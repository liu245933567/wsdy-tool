import EventEmitter from 'node:events';
import net from 'node:net';
import os from 'node:os';

import type { DummyClient } from './client';
import type { MessageData, MessageEvent, SendData, SendParser } from './pack';
import type { DummyLogger } from './types';
import { CONFIG } from './constant';
import { DataStream, genNoText, messageParser, no, sendParser } from './pack';

// 数据包大小的最大值
const MAX_PACKET_SIZE = 65536;

// 数据包头大小
const PACKET_HEADER_SIZE = 10;

// CMD_ECHO 的发送间隔
const ECHO_INTERVAL = 10 * 1000 + 15;

// websockt 测试分包发送
// const debug_send = 0;

function getKey(decimalKey: number) {
  const keyMap: Record<number, number> = {
    1: 357,
    2: 279,
    3: 353,
    4: 345,
    5: 329,
    6: 267,
    7: 377,
    8: 369,
    9: 317,
    10: 365,
    11: 339,
    12: 341,
    13: 315,
    14: 363,
    15: 311,
    16: 303,
    17: 287,
    18: 351,
    19: 335,
    20: 327,
    21: 275,
    22: 323,
    23: 297,
    24: 299,
    25: 273,
    26: 321,
    27: 269,
    28: 261,
    29: 371,
    30: 309,
    31: 293,
    32: 285,
    33: 359,
    34: 281,
    35: 381,
  };

  if (decimalKey in keyMap) {
    return keyMap[decimalKey];
  } else {
    console.error('Key not found!');
    return -1;
  }
}

function decryptData(data: Buffer, key1: number) {
  const v12 = key1 & 255;
  const v6 = 254;
  const result = [...data];

  if (v12 > 1) {
    for (let j = 0; j < data.length; ++j) {
      let v8 = 1;
      let v9 = v12;
      let v7 = data[j];

      if (v7 >= 254) {
        result[j] = v7;
      } else {
        while (v9 !== 1) {
          if ((v9 & 1) > 0) {
            v8 = (v8 * v7) % v6;
          }
          v9 >>= 1;
          v7 = (v7 * v7) % v6;
        }
        result[j] = (v7 * v8) % v6;
      }
    }
  }

  return result;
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

  createTime = os.uptime();
  socket: net.Socket | null = null;

  loginType = CONFIG.loginType;

  logger?: DummyLogger;

  connectGS = false;

  fourthByte = 0;

  constructor(private parent: DummyClient) {
    super();
    this.logger = parent.clusterContext.logger;
    this.regCallback(no.CMD_ECHO, this.onEcho.bind(this));
    this.regCallback(no.MSG_REPLY_ECHO, this.onReplyEcho.bind(this));
  }

  getTimeMs() {
    return Math.floor((os.uptime() - this.createTime) * 1000);
  }

  onEcho(_data: MessageData<no.CMD_ECHO>) {
    this.sendCmd(no.MSG_REPLY_ECHO, { reply_time: this.getTimeMs() });
  }

  onReplyEcho(data: MessageData<no.MSG_REPLY_ECHO>) {
    this.peerTime = data.peer_time;
  }

  keepAlive() {
    if (!this.socket) {
      return;
    }

    this.sendCmd(no.CMD_ECHO, {
      current_time: this.getTimeMs(),
      peer_time: this.peerTime,
    });

    this.t = setTimeout(this.keepAlive.bind(this), ECHO_INTERVAL);
  }

  /** 注册回调函数 */
  regCallback<K extends keyof MessageEvent>(
    msgType: K,
    cb: (data: MessageData<K>) => void,
  ) {
    const existingListeners = this.listeners(msgType);

    if (existingListeners.length > 0) {
      this.logger?.warn(`编号为: ${no[msgType]} 的消息已注册过回调函数!`);
      return;
    }

    this.on(msgType, cb as never);
  }

  /** 执行回调函数 */
  doCallback<K extends keyof MessageEvent>(msgType: K, data: MessageData<K>) {
    const existingListeners = this.listeners(msgType);

    if (existingListeners.length === 0) {
      this.logger?.warn(
        `编号为: ${genNoText(msgType)} 的消息未注册过回调函数!`,
      );
      return;
    }
    // @ts-expect-error EventEmitter type mismatch
    this.emit(msgType, data);
  }

  // 连接
  connect(host: string, port: number) {
    this.peerTime = 0;
    if (this.t) {
      clearTimeout(this.t);
      this.t = null;
    }

    // if (this.loginType == 1) this.socket = new ws('ws://' + host + ':' + port);
    // else this.socket = net.connect({ host: host, port: port });
    this.socket = net.connect({ host: host, port: port });

    this.socket.on('error', (error) => {
      this.socket = null;
      this.doCallback(no.MSG_CLIENT_DISCONNECTED, {
        result: 'error',
      });
      this.logger?.error(error, 'socket error');
    });

    this.socket.on('end', () => {
      this.socket = null;
      this.doCallback(no.MSG_CLIENT_DISCONNECTED, { result: 'end' });
      this.logger?.info('socket end');
    });

    this.socket.on('connect', () => {
      this.doCallback(no.MSG_CLIENT_CONNECTED, { result: 1 });
      if (this.connectGS) {
        this.keepAlive();
      }
    });

    this.socket.on('data', (data) => {
      this.onData(data);
    });

    this.readSize = 0;
    this.readHead = true;
    this.needReadSize = PACKET_HEADER_SIZE;
    this.writeIndex = 0;
  }

  end() {
    if (this.socket) {
      this.socket.end();
      this.socket = null;
    }
  }

  destroy() {
    if (this.socket) {
      this.socket.destroy();
      this.socket = null;
    }
  }

  setConnectGS(connectGS: boolean) {
    this.connectGS = connectGS;
  }

  getConnectGS() {
    return this.connectGS;
  }

  /** 发送命令 */
  sendCmd<K extends keyof SendParser>(cmd: K, data: SendData<K>) {
    if (!this.socket) {
      this.logger?.warn('未发现连接');
      return;
    }

    const fn = sendParser[cmd];

    if (typeof fn !== 'function') {
      this.logger?.warn(`未找到命令解析器: ${genNoText(cmd)}`);
      return;
    }

    if (cmd !== no.CMD_ECHO && cmd !== no.MSG_REPLY_ECHO) {
      // 如果开启输出
      if (this.parent.clusterContext.debugOn) {
        this.logger?.info(`[Send ${genNoText(cmd)}] ${JSON.stringify(data)}`);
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
    ds.putShort(cmd);
    fn(ds, data);
    const len = ds.getPutLen();

    // 前面 8 个字节属于包头，不计算在长度内
    this.writeBuf.writeUInt16BE(len - PACKET_HEADER_SIZE, idx + 8);

    // 打印发送的原始数据
    // var temp = Buffer.from(this.writeBuf.slice(idx, idx + len), 'ascii');
    // console.log('send data: ' + console.log(JSON.stringify(temp)));

    const buf = this.writeBuf.subarray(idx, idx + len);

    this.logger?.info(`[Send ${genNoText(cmd)}] ${buf.toString('hex')}`);

    this.socket.write(buf);
    this.writeIndex += len;
  }

  /** 接收数据 */
  onData(data: Buffer) {
    let dataLen = data.length;
    let index = 0;
    let needLen = this.needReadSize;

    // if (this.loginType == 1) data = Buffer.from(data, 'ascii');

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

  parseData(buf: Buffer, start: number, end: number) {
    // this.logger?.info(`[Parse ${buf.toString('hex')}]`);
    if (this.readHead) {
      if (buf[start] != 77 && buf[start + 1] != 90) {
        return;
      }

      this.readHead = false;
      this.fourthByte = buf[start + 3];

      this.needReadSize = buf.readUInt16BE(start + 8);
      return;
    }

    this.readHead = true;
    this.needReadSize = PACKET_HEADER_SIZE;

    if (start >= end || start >= buf.length) {
      return;
    }

    const dataToProcess = buf.subarray(start, end);

    if (this.fourthByte > 0) {
      const key = getKey(this.fourthByte);
      if (key !== -1) {
        const decryptedData = decryptData(dataToProcess, key);
        buf = Buffer.from(decryptedData);
        end = buf.length;
        start = 0;
      } else {
        return;
      }
    } else {
      return;
    }

    // 读取消息类型
    let type = buf.readUInt16BE(start) as no;
    start += 2;

    const fn = messageParser[type as keyof typeof messageParser];

    if ((type as number) > 0 && typeof fn == 'function') {
      // 解析数据包
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const data: any = {};
      fn(data, new DataStream(buf, start, end));

      if (type === no.MSG_SYNC_MESSAGE) {
        type = data.sync_msg;
      }

      if (type !== no.CMD_ECHO && type !== no.MSG_REPLY_ECHO) {
        // 如果开启输出
        if (this.parent.clusterContext.debugOn) {
          this.logger?.info(data, `[RCV ${genNoText(type)}]`);
        }
      }

      // 调用对应的回调函数
      this.doCallback(type, data as never);
    } else {
      this.logger?.warn(`Not found msg parser for type: ${type}`);
    }
  }
}
