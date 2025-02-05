import EventEmitter from 'node:events';
import net from 'node:net';
import os from 'node:os';

import type {
  MessageData,
  MessageEvent,
  MessageParser,
  SendEvent,
} from './pack';
import type { DummyAppContext } from './types';
import { DataStream, HEAD, messageParser, sendParser } from './pack';

// 数据包大小的最大值
const MAX_PACKET_SIZE = 65536;

// 数据包头大小
const PACKET_HEADER_SIZE = 10;

// CMD_ECHO 的发送间隔
const ECHO_INTERVAL = 10 * 1000 + 15;

interface ConnectionProps {
  dummyAppContext: DummyAppContext;
}

export class Connection extends EventEmitter<MessageEvent> {
  readBuf = Buffer.alloc(MAX_PACKET_SIZE);
  readSize = 0; // 已读取的数据大小
  readHead = true;
  needReadSize = PACKET_HEADER_SIZE;

  writeBuf = Buffer.alloc(MAX_PACKET_SIZE * 2);
  writeIndex = 0;

  peerTime = 0;
  t: NodeJS.Timeout | null = null;

  connectOption: net.SocketConnectOpts | null = null;

  createTime = os.uptime();

  connectGS = false;

  private tcp = new net.Socket();

  private dummyAppContext: DummyAppContext;

  constructor(props: ConnectionProps) {
    super();
    this.dummyAppContext = props.dummyAppContext;
    this.init();
  }

  getTimeMs() {
    return Math.floor((os.uptime() - this.createTime) * 1000);
  }

  onEcho(_data: MessageData<HEAD.CMD_ECHO>) {
    this.send(HEAD.MSG_REPLY_ECHO, { reply_time: this.getTimeMs() });
  }

  keepAlive() {
    if (!this.tcp) {
      return;
    }

    this.send(HEAD.CMD_ECHO, {
      current_time: this.getTimeMs(),
      peer_time: this.peerTime,
    });

    this.t = setTimeout(this.keepAlive.bind(this), ECHO_INTERVAL);
  }

  onReplyEcho(data: MessageData<HEAD.MSG_REPLY_ECHO>) {
    this.peerTime = data.peer_time;
  }

  setConnectGS(connectGS: boolean) {
    this.connectGS = connectGS;
  }

  getConnectGS() {
    return this.connectGS;
  }

  getIsConnected() {
    return false;// TODO: 完善判断
    // return this.tcp.connecting || this.tcp.writable;
  }

  private init() {
    this.tcp.on('connect', () => {
      this.dummyAppContext.logger?.info(`成功连接到服务`);
      this.emit(HEAD.MSG_CLIENT_CONNECTED, {
        result: 1,
      });
    });
    this.tcp.on('error', () => {
      this.dummyAppContext.logger?.error(`连接错误`);
    });
    this.tcp.on('close', () => {
      this.dummyAppContext.logger?.info('连接关闭');
      this.emit(HEAD.MSG_CLIENT_DISCONNECTED, {
        result: 0,
      });
    });
    this.tcp.on('data', (data) => {
      this.onData(data);
    });
    this.on(HEAD.CMD_ECHO, this.onEcho.bind(this));
    this.on(HEAD.MSG_REPLY_ECHO, (data) => {
      this.peerTime = data.peer_time;
    });
  }

  public connect(opts: net.SocketConnectOpts) {
    this.connectOption = opts;

    this.peerTime = 0;
    if (this.t) {
      clearTimeout(this.t);
      this.t = null;
    }

    this.readSize = 0;
    this.readHead = true;
    this.needReadSize = PACKET_HEADER_SIZE;
    this.writeIndex = 0;

    this.tcp.connect(opts);
  }

  end() {
    this.tcp.end();
  }

  destroy() {
    this.tcp.destroy();
  }

  private onData(data: Buffer) {
    let dataLen = data.length;
    let index = 0;
    let needLen = this.needReadSize;

    if (this.readSize > 0) {
      if (dataLen + this.readSize < needLen) {
        data.copy(this.readBuf, this.readSize);
        this.readSize += dataLen;
        return;
      }

      index = needLen - this.readSize;
      data.copy(this.readBuf, this.readSize, 0, index);
      dataLen -= index;
      this.parseData(this.readBuf, 0, needLen);
      this.readSize = 0;
    }

    if (0 == dataLen) {
      return;
    }

    needLen = this.needReadSize;
    while (dataLen >= needLen) {
      if (needLen == 0) {
        return;
      }

      this.parseData(data, index, index + needLen);
      index += needLen;
      dataLen -= needLen;
      if (dataLen > 0) {
        // parseData 中有可能修改该值
        needLen = this.needReadSize;
      } else {
        break;
      }
    }

    if (dataLen > 0) {
      data.copy(this.readBuf, 0, index);
      this.readSize = dataLen;
    }
  }

  private parseData(buf: Buffer, start: number, end: number) {
    if (this.readHead) {
      if (buf[start] != 77 && buf[start + 1] != 90)
        // 无效包头
        return;

      this.readHead = false;
      this.needReadSize = buf.readUInt16BE(start + 8);
      return;
    }

    this.readHead = true;
    this.needReadSize = PACKET_HEADER_SIZE;

    if (start >= end || start >= buf.length) {
      return;
    }

    let type = buf.readUInt16BE(start);

    start += 2;

    const messageFn = messageParser[type as keyof MessageParser];

    if (!messageFn || type <= 0) {
      this.dummyAppContext.logger?.warn(
        `未找到 Header 为"${HEAD[type] || '0x' + type.toString(16)}" Message Parser 方法!`,
      );
      return;
    }

    // 解析数据包
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = {};
    messageFn(data, new DataStream(buf, start, end));

    if (type === (HEAD.MSG_SYNC_MESSAGE as number)) {
      type = data.sync_msg;
    }

    if (
      type !== (HEAD.CMD_ECHO as number) &&
      type !== (HEAD.MSG_REPLY_ECHO as number)
    ) {
      this.dummyAppContext.logger?.info('[RCV ' + type + ']');
      this.dummyAppContext.logger?.info(JSON.stringify(data));

      // 如果开启输出
      if (this.dummyAppContext.debugOn) {
        this.dummyAppContext.logger?.info(JSON.stringify(data));
      }
    }

    // 调用对应的回调函数
    this.emit(type, data);
  }

  // 发送命令
  send<K extends keyof SendEvent>(type: K, payload: SendEvent[K][0]) {
    if (!this.tcp.writable) {
      this.dummyAppContext.logger?.error('无法发送消息，连接不可写');
      return;
    }

    const parserFn = sendParser[type];

    if (typeof parserFn !== 'function') {
      this.dummyAppContext.logger?.warn(
        `未找到 Header 为"${HEAD[type]}" Cmd Parser 方法!`,
      );
      return;
    }

    if (type !== HEAD.CMD_ECHO && type !== HEAD.MSG_REPLY_ECHO) {
      this.dummyAppContext.logger?.info(`[Send ${HEAD[type]}]`);
      this.dummyAppContext.logger?.info(JSON.stringify(payload));

      // 如果开启输出
      if (this.dummyAppContext.debugOn) {
        this.dummyAppContext.logger?.info(JSON.stringify(payload));
      }
    }

    if (this.writeBuf.length - this.writeIndex < MAX_PACKET_SIZE) {
      this.writeIndex = 0;
    }

    const idx = this.writeIndex;
    const ds = new DataStream(this.writeBuf, idx, idx + MAX_PACKET_SIZE);

    ds.putChar(77); // 'M'
    ds.putChar(90); // 'Z'
    ds.putShort(0);
    ds.putLong(this.getTimeMs());
    ds.putShort(0);
    ds.putShort(type);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    parserFn(ds, payload as any);
    const len = ds.getPutLen();

    // 前面 8 个字节属于包头，不计算在长度内
    this.writeBuf.writeUInt16BE(len - PACKET_HEADER_SIZE, idx + 8);

    // 打印发送的原始数据
    // var temp = Buffer.from(this.writeBuf.slice(idx, idx + len), 'ascii');
    // console.log('send data: ' + console.log(JSON.stringify(temp)));

    this.tcp.write(this.writeBuf.subarray(idx, idx + len));

    this.writeIndex += len;
  }
}
