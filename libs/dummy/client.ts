import crypto from 'node:crypto';
import os from 'node:os';
import { pick } from 'lodash-es';

import type { MessageData } from './pack';
import type {
  DummyAppContext,
  DummyClientConfig,
  DummyLogger,
  KickoffData,
} from './types';
import { CONSTANT, VERSION } from './constant';
import { encrypt } from './des';
import { AutoWalk } from './module.autowalk';
import { Connection } from './module.connection';
import { GmModule } from './module.gm';
import { Instruction } from './module.instruction';
import { Me } from './module.me';
import { no } from './pack';
import { TimmerCluster } from './timer';

interface DummyClientProps {
  clusterContext: DummyAppContext;
  clientConfig: DummyClientConfig;
  connectType?: 1 | 2;
}

export class DummyClient {
  modules = {} as {
    connection: Connection;
    me: Me;
    gm: GmModule;
    autoWalk: AutoWalk;
    instruction: Instruction;
  };

  logger: DummyLogger;

  private polar = 1;
  private gender = 1;

  private connectType = 1;
  private connectAAA = false;
  private connectGS = false;
  private createCount = 0;
  private connectAAACount = 0;
  private lineupLogin = 0;

  private loginAAAStep = 0;
  private loginType = 'normal';

  clientConfig: DummyClientConfig;
  clusterContext: DummyAppContext;

  private account: string;
  private privilege = 0;
  private seed = 0;
  private authKey = 0;
  private cookie = '';
  private char = '';

  private requestLineTimer: NodeJS.Timeout | null = null;
  private waitInTimer: NodeJS.Timeout | null = null;

  private gs = '';
  private gsPort = 0;

  /** 当前加载的 gid */
  private currentGid = '';

  timmerCluster = new TimmerCluster();

  get state() {
    return {
      currentGid: this.currentGid,
      privilege: this.privilege,
      status: this.connectGS ? 'GSING' : this.connectAAA ? 'AAAING' : 'NONING',
      info: pick(this.modules.me.data, [
        'tao',
        'polar',
        'title',
        'level',
        'name',
        'gender',
        'map_name',
        'x',
        'y',
      ]),
      gsPort: this.gsPort,
    };
  }

  childLogger: DummyLogger;

  constructor(props: DummyClientProps) {
    this.clientConfig = props.clientConfig;
    this.clusterContext = props.clusterContext;

    this.childLogger = props.clusterContext.logger.child({
      name: this.clientConfig.account.replace('110001', ''),
    });

    this.logger = {
      trace: (...args) => {
        if (this.clusterContext.debugOn) {
          this.childLogger.trace(...args);
        }
      },
      info: (...args) => {
        if (this.clusterContext.debugOn) {
          this.childLogger.info(...args);
        }
      },
      warn: (...args) => {
        if (this.clusterContext.debugOn) {
          this.childLogger.warn(...args);
        }
      },
      error: (...args) => {
        if (this.clusterContext.debugOn) {
          this.childLogger.error(...args);
        }
      },
    } as DummyLogger;

    this.account = this.clientConfig.account;

    const connection = new Connection({
      logger: this.logger,
      clusterContext: this.clusterContext,
    });
    this.modules.connection = connection;
    this.modules.me = new Me(this);
    this.modules.autoWalk = new AutoWalk(this);
    this.modules.instruction = new Instruction(this);
    this.modules.gm = new GmModule(this);
    this.connectType = props.connectType ?? 1;

    if (this.connectType == CONSTANT.CONNECT_TYPE.NORMAL) {
      connection.regCallback(
        no.MSG_CLIENT_CONNECTED,
        this.onConnected.bind(this),
      );
      connection.regCallback(
        no.MSG_CLIENT_DISCONNECTED,
        this.onDisConnected.bind(this),
      );

      connection.regCallback(
        no.MSG_L_ANTIBOT_QUESTION,
        this.onAntibotQuestion.bind(this),
      );
      connection.regCallback(
        no.MSG_L_CHECK_USER_DATA,
        this.onCheckUserData.bind(this),
      );
      connection.regCallback(
        no.MSG_L_START_LOGIN,
        this.onStartLogin.bind(this),
      );
      connection.regCallback(no.MSG_L_AUTH, this.onAuth.bind(this));
      connection.regCallback(
        no.MSG_L_SERVER_LIST,
        this.onServerList.bind(this),
      );
      connection.regCallback(
        no.MSG_L_AGENT_RESULT,
        this.onAgentResult.bind(this),
      );
      connection.regCallback(
        no.MSG_EXISTED_CHAR_LIST,
        this.onCharList.bind(this),
      );
      connection.regCallback(no.MSG_RANDOM_NAME, this.onRandomName.bind(this));
      connection.regCallback(
        no.MSG_L_WAIT_IN_LINE,
        this.onWaitInLine.bind(this),
      );
      connection.regCallback(no.MSG_DIALOG_OK, this.onDialogOk.bind(this));
      connection.regCallback(
        no.MSG_NOTIFY_MISC_EX,
        this.onNotifyMiscEx.bind(this),
      );
      connection.regCallback(no.MSG_OTHER_LOGIN, this.onOtherLogin.bind(this));
      connection.regCallback(
        no.MSG_ACCOUNT_IN_OTHER_SERVER,
        this.onAccountInOtherServer.bind(this),
      );
      connection.regCallback(
        no.MSG_SWITCH_SERVER,
        this.onSwitchServer.bind(this),
      );
      connection.regCallback(
        no.MSG_SWITCH_SERVER_EX,
        this.onSwitchServer.bind(this),
      );
      connection.regCallback(
        no.MSG_SPECIAL_SWITCH_SERVER_EX,
        this.onSpecialSwitchServerEx.bind(this),
      );
    } else {
      connection.regCallback(
        no.MSG_CLIENT_CONNECTED,
        this.onLineUpConnected.bind(this),
      );
      connection.regCallback(
        no.MSG_CLIENT_DISCONNECTED,
        this.onLineUpDisConnected.bind(this),
      );
      connection.regCallback(
        no.MSG_L_START_LOGIN,
        this.onLineUpStartLogin.bind(this),
      );
      connection.regCallback(
        no.MSG_L_CHARGE_DATA,
        this.onChargeData.bind(this),
      );
    }
  }

  /** 登录 */
  login(loginType?: string) {
    const { connection } = this.modules;
    const { host, aaaPort } = this.clientConfig;

    this.logger.info(
      `登录开始 login -> loginAAAStep: ${this.loginAAAStep} connectType: ${this.connectType}`,
    );
    this.connectAAA = true;
    this.connectGS = false;
    connection.setConnectGS(false);
    this.loginAAAStep = 0;
    this.loginType = loginType ?? CONSTANT.ACCOUNT_TYPE.NORMAL;
    ++this.connectAAACount;

    if (connection.socket) {
      // 存在旧连接
      connection.end();
    } else {
      // 没有连接，连接 AAA
      this.logger.info(`连接 AAA: ${host}:${aaaPort}`);
      connection.connect(host, aaaPort);
    }
  }

  /** 注销 */
  private logout() {
    const { connection } = this.modules;
    this.connectGS = false;
    connection.setConnectGS(false);
    this.connectAAA = false;
    connection.sendCmd(no.CMD_LOGOUT, { reason: 3 });
  }

  /** 请求线路信息 */
  private doRequestLine(_type: string) {
    if (1 != this.loginAAAStep) return;

    if (!this.connectAAA) {
      // 与 AAA 没有连接
      this.login();
      return;
    }

    const { connection } = this.modules;

    this.logger.info('执行 doRequestLine -> CMD_L_REQUEST_LINE_INFO.');
    connection.sendCmd(no.CMD_L_REQUEST_LINE_INFO, { account: this.account });

    if (this.requestLineTimer) {
      // 定时器有效
      clearTimeout(this.requestLineTimer);
      this.requestLineTimer = null;
    }

    // xx 秒后重试

    this.requestLineTimer = setTimeout(() => {
      this.doRequestLine('setTimeout' + os.uptime());
    }, 180000);
  }

  /** 登录 */
  private doLogin() {
    const { connection, me } = this.modules;

    if (me.loginTimer) {
      clearTimeout(me.loginTimer);
      me.loginTimer = null;
    }

    this.logger.info(`执行 doLogin -> CMD_LOGIN`);
    connection.sendCmd(no.CMD_LOGIN, {
      user: this.account,
      seed: this.seed,
      auth_key: this.authKey,
      emulator: 1,
      sight_scope: 0,
      version: VERSION.ver_code,
      // clientid: '',
      // netStatus: 0,
      // adult: -1,
      // signature: '',
      // clientname: '',
    });
  }

  private onConnected(data: MessageData<no.MSG_CLIENT_CONNECTED>) {
    if (!data.result) {
      this.onDisConnected(data);
      return;
    }

    this.logger.info('onConnected 已连接!');
    if (this.connectAAA) {
      // 连接 AAA 成功
      this.loginAAAStep = 1;

      // 请求队列信息
      this.doRequestLine('onConnected');
    } else {
      // 连接 gs 成功
      this.doLogin();
    }
  }

  private onDisConnected(data: MessageData<no.MSG_CLIENT_DISCONNECTED>) {
    this.logger.info(
      `onDisConnected -> ${data.result} loginAAAStep -> ${this.loginAAAStep}`,
    );

    const { connection, me } = this.modules;

    if (this.connectAAA) {
      this.logger.info('AAA 断开连接!');

      // aaa 断开连接了
      this.connectAAA = false;

      if (2 === this.loginAAAStep) {
        return;
      }

      if (4 === this.loginAAAStep) {
        this.logger.info(`连接 GS: ${this.gs}:${this.gsPort}`);
        this.connectGS = true;
        connection.setConnectGS(true);
        connection.connect(this.gs, this.gsPort);
        return;
      }

      // n 秒后，重连aaa
      this.timmerCluster.setTimeout(() => {
        if (this.connectAAA || this.connectGS) return;
        this.login();
      }, 30000);
    } else if (this.connectGS) {
      if (me.isInswitchServer) {
        me.isInswitchServer = false;

        // 需要连接 GS
        this.logger.info(`切换至 GS: ${this.gs}:${this.gsPort}`);
        connection.setConnectGS(true);
        connection.connect(this.gs, this.gsPort);
      } else {
        this.logger.info('GS 断开连接!');

        // gs 断开连接了
        this.connectGS = false;
        connection.setConnectGS(false);

        // n 秒后，重连aaa
        this.timmerCluster.setTimeout(() => {
          if (this.connectAAA || this.connectGS) return;
          this.login();
        }, 10000);
      }
    } else {
      // 已经都连接上了，断开了
      this.logger.info('注销 断开连接!');
    }
  }

  /** 换线 */
  private onSwitchServer(msgData: MessageData<no.MSG_SWITCH_SERVER>) {
    if (!msgData.result) return;

    const { connection, me } = this.modules;

    const args = msgData.msg.split(',');

    this.gs = args[0];
    this.gsPort = parseInt(args[1]);

    const arrUint32 = new Uint32Array([parseInt(args[2]), parseInt(args[3])]);
    this.authKey = arrUint32[0];
    this.seed = arrUint32[1];

    // 断开连接
    me.isInswitchServer = true;
    connection.end();
    this.logger.trace('onSwitchServer.end');
  }

  /** 跨服换线 */
  private onSpecialSwitchServerEx(
    msgData: MessageData<no.MSG_SPECIAL_SWITCH_SERVER_EX>,
  ) {
    if (!msgData.result) return;

    const { connection, me } = this.modules;

    const args = msgData.msg.split(',');
    this.gs = args[0];
    this.gsPort = parseInt(args[1]);

    const arrUint32 = new Uint32Array([parseInt(args[2]), parseInt(args[3])]);
    this.authKey = arrUint32[0];
    this.seed = arrUint32[1];
    this.char = args[4];

    // 断开连接
    me.isInswitchServer = true;
    connection.destroy();
    this.logger.trace('onSpecialSwitchServerEx.end');
  }

  private onAntibotQuestion(_msgData: MessageData<no.MSG_L_ANTIBOT_QUESTION>) {
    this.modules.connection.sendCmd(no.CMD_L_CHECK_USER_DATA, { data: '' });
  }

  private onCheckUserData(msgData: MessageData<no.MSG_L_CHECK_USER_DATA>) {
    const { connection } = this.modules;
    const { dist } = this.clientConfig;

    if (!msgData.result) {
      this.logger.error('Check user data failed!');
    } else {
      this.cookie = msgData.cookie;
      let userId = this.account;
      if (userId.startsWith('110001')) {
        userId = userId.slice(6);
      }
      const token = crypto.createHash('md5').update(userId).digest('hex');
      encrypt(
        `userId=${userId}&game=wd&channelNo=110001&token=${token}`,
        this.cookie,
        (error, encodePwd) => {
          if (error) {
            this.logger.error(error);
            connection.end();
            this.logger.trace('onCheckUserData.end');
          } else {
            connection.sendCmd(no.CMD_L_ACCOUNT, {
              type: this.loginType,
              account: this.account,
              pwd: encodePwd,
              // mac: 'console_mac',
              data: '',
              lock: '',
              dist,
              // auth3rd: 0,
              // ver: VERSION.ver,
            });
          }
        },
      );
    }
  }

  private onAuth(data: MessageData<no.MSG_L_AUTH>) {
    const { connection } = this.modules;

    if (data.result != 1) {
      this.logger.error(`onAuth : ${data.msg}`);
      return;
    }

    this.authKey = data.auth_key;
    this.logger.trace('CMD_L_GET_SERVER_LIST');

    connection.sendCmd(no.CMD_L_GET_SERVER_LIST, {
      account: this.account,
      auth_key: this.authKey,
      dist: this.clientConfig.dist,
    });
  }

  private onServerList(data: MessageData<no.MSG_L_SERVER_LIST>) {
    const { connection } = this.modules;
    const { defaultGs } = this.clientConfig;

    if (data.count < 1) {
      this.logger.error('Not found game server!');
      return;
    }

    if (defaultGs) {
      connection.sendCmd(no.CMD_L_CLIENT_CONNECT_AGENT, {
        account: this.account,
        auth_key: this.authKey,
        server: defaultGs,
      });

      return;
    }

    connection.sendCmd(no.CMD_L_CLIENT_CONNECT_AGENT, {
      account: this.account,
      auth_key: this.authKey,
      server: data.server0 as string,
    });
  }

  private onAgentResult(data: MessageData<no.MSG_L_AGENT_RESULT>) {
    this.seed = data.seed;
    this.authKey = data.authKey;
    this.privilege = data.privilege;

    const { connection } = this.modules;
    if (data.result != 0) {
      this.gs = data.ip;

      this.gsPort = data.port;
      connection.end();

      this.logger.trace('onAgentResult.end');

      this.loginAAAStep = 4;
    } else {
      this.logger.error(`agentResult : ${data.msg}`);
      this.loginAAAStep = 5;
    }
  }

  private onCharList(data: MessageData<no.MSG_EXISTED_CHAR_LIST>) {
    const { connection, me } = this.modules;
    // const { genCharName } = this.clusterContext;

    // 标记为还没进入游戏世界
    if (me.loginTimer) {
      clearTimeout(me.loginTimer);
    }

    me.loginTimer = this.timmerCluster.setTimeout(
      this.doLogin.bind(this),
      30000,
    );

    if (data.count === 0) {
      const { defaultPolar, defaultGender } = this.clientConfig;

      this.polar = defaultPolar ?? (Math.floor(Math.random() * 10) % 5) + 1;
      this.gender = defaultGender ?? Math.floor(Math.random() * 2) + 1;

      this.logger.info(
        {
          data: {
            defaultPolar,
            defaultGender,
            polar: this.polar,
            gender: this.gender,
          },
        },
        '当前没有角色，准备生成角色',
      );

      connection.sendCmd(no.CMD_RANDOM_NAME, { gender: this.gender - 1 });
      // TODO: 发现游戏自带随机名字不好使时候打开
      // this.onRandomName(
      //   genCharName({
      //     gender: this.gender,
      //     account: this.account,
      //   }),
      // );
      ++this.createCount;
    } else if (
      data[0].trading_state == 0 ||
      data[0].trading_state == CONSTANT.TRADING_STATE.SHOW
    ) {
      const { defaultRoleName } = this.clientConfig;

      const tar = data.chars.find((item) => item.name === defaultRoleName);

      // 加载第一个角色
      connection.sendCmd(no.CMD_LOAD_EXISTED_CHAR, {
        char_name: tar?.name ?? data[0].name,
      });

      this.logger.info(`加载角色: ${tar?.name ?? data[0].name}`);
    } else if (
      data[0].trading_state == CONSTANT.TRADING_STATE.TIMEOUT ||
      data[0].trading_state == CONSTANT.TRADING_STATE.CANCEL ||
      data[0].trading_state == CONSTANT.TRADING_STATE.FORCE_CLOSED
    ) {
      // 角色寄售已经超时了，自动取回
      connection.sendCmd(no.CMD_TRADING_CANCEL_ROLE, { gid: data[0].gid });
      this.logger.info(`从寄售中取回角色: ${data[0].name}`);
    } else {
      this.logger.info(
        `无法加载角色: ${data[0].name} 状态: ${data[0].trading_state}`,
      );
    }
  }

  private onRandomName(data: MessageData<no.MSG_RANDOM_NAME>) {
    const { connection } = this.modules;
    this.logger.info(`创建角色: ${data.new_name}`);
    connection.sendCmd(no.CMD_CREATE_NEW_CHAR, {
      polar: this.polar,
      gender: this.gender,
      char_name: data.new_name,
    });
  }

  private onWaitInLine(data: MessageData<no.MSG_L_WAIT_IN_LINE>) {
    this.logger.info(`等待排队: ${data.line_name}`);

    if (this.requestLineTimer) {
      // 定时器有效
      clearTimeout(this.requestLineTimer);
      this.requestLineTimer = null;
    }

    if (this.loginAAAStep == 3) {
      return;
    }

    if (this.loginAAAStep == 4) {
      return;
    }

    this.loginAAAStep = 2;

    // 压力测试下一次连接的数据
    let interval = 0;
    if (data.expect_time < 180) {
      interval = data.reconnet_time;
    } else {
      interval = 10 + data.reconnet_time;
    }

    interval = interval * 1000;

    if (this.waitInTimer) {
      // 定时器有效
      clearTimeout(this.waitInTimer);
      this.waitInTimer = null;
    }

    this.waitInTimer = this.timmerCluster.setTimeout(() => {
      if (this.loginAAAStep == 3) {
        return;
      }

      if (this.loginAAAStep == 4) {
        return;
      }

      if (0 == data.keep_alive) {
        this.logger.info('设置登录超时');
        this.login();
      } else if (1 == data.keep_alive) {
        this.loginAAAStep = 1;
        this.doRequestLine('onWaitInLine');
      }
    }, interval);
  }

  private onStartLogin(data: MessageData<no.MSG_L_START_LOGIN>) {
    this.logger.info('开始登录');

    if (this.loginAAAStep == 3) {
      return;
    }

    const { connection } = this.modules;

    this.loginAAAStep = 3;
    this.cookie = data.cookie;
    let userId = this.account;
    if (userId.startsWith('110001')) {
      userId = userId.slice(6);
    }
    const token = crypto.createHash('md5').update(userId).digest('hex');
    encrypt(
      `userId=${userId}&game=wd&channelNo=110001&token=${token}`,
      this.cookie,
      (error, encodePwd) => {
        if (error) {
          this.logger.error(error);
          connection.end();
          this.logger.trace('onStartLogin.end');
        } else {
          connection.sendCmd(no.CMD_L_ACCOUNT, {
            type: this.loginType,
            account: this.account,
            pwd: encodePwd,
            // mac: 'console_mac',
            data: '',
            lock: '',
            dist: this.clientConfig.dist,
            // auth3rd: 0,
            // ver: VERSION.ver,
          });
        }
      },
    );
  }

  private onChargeData(_data: MessageData<no.MSG_L_CHARGE_DATA>) {
    this.logger.trace(`onChargeData : ${this.account}`);

    // TODO 接收到充值数据
    // TODO 考虑发送给服务器，有服务器实现 http 请求
  }

  private onLineUpConnected(_data: MessageData<no.MSG_CLIENT_CONNECTED>) {
    const { connection } = this.modules;
    if (this.lineupLogin == 1) {
      let userId = this.account;

      if (userId.startsWith('110001')) {
        userId = userId.slice(6);
      }
      const token = crypto.createHash('md5').update(userId).digest('hex');

      encrypt(
        `userId=${userId}&game=wd&channelNo=110001&token=${token}`,
        this.cookie,
        (error, encodePwd) => {
          if (error) {
            this.logger.error(error);
            connection.end();
            this.logger.trace('charge onConnected.end');
          } else {
            this.logger.trace('charge CMD_L_ACCOUNT');
            connection.sendCmd(no.CMD_L_ACCOUNT, {
              type: this.loginType,
              account: this.account,
              pwd: encodePwd,
              // mac: 'console_mac',
              data: '',
              lock: '',
              dist: this.clientConfig.dist,
              // auth3rd: 0,
              // ver: ver.ver,
            });
          }
        },
      );

      this.lineupLogin = 2;
    } else {
      if (this.loginType == CONSTANT.ACCOUNT_TYPE.CHARGE) {
        // 充值
        connection.sendCmd(no.CMD_L_START_RECHARGE, {
          account: this.account,
          chargeType: Math.ceil(Math.random() * 6),
        });
      } else if (this.loginType == CONSTANT.ACCOUNT_TYPE.INSIDER) {
        // 购买会员
        connection.sendCmd(no.CMD_L_START_BUY_INSIDER, {
          account: this.account,
          type: Math.ceil(Math.random() * 3),
        });
      }
    }
  }

  private onLineUpDisConnected(
    msgData: MessageData<no.MSG_CLIENT_DISCONNECTED>,
  ) {
    if (msgData.result !== 'end') {
      // 重启
      this.restartWaitLine();
      return;
    }

    if (this.lineupLogin == 1) {
      this.login(this.loginType);
    } else if (this.lineupLogin == 2) {
      void 0;
    } else {
      // 重启
      this.restartWaitLine();
    }
  }

  private onLineUpStartLogin(msgData: MessageData<no.MSG_L_START_LOGIN>) {
    // 重连
    this.cookie = msgData.cookie;
    this.lineupLogin = 1;
  }

  private restartWaitLine() {
    // 过一段时间重新开启
    this.timmerCluster.setTimeout(() => {
      this.waitLineAction(this.account, this.loginType);
    }, 1);
  }

  private waitLineAction(_account: string, _loginType: string) {
    // TODO: 完善
    void 0;
  }

  private onDialogOk(data: MessageData<no.MSG_DIALOG_OK>) {
    const { me } = this.modules;
    this.logger.trace(`dialog ok : ${data.msg}`);

    me.onDialogOk(data);
  }

  private onNotifyMiscEx(data: MessageData<no.MSG_NOTIFY_MISC_EX>) {
    const { me } = this.modules;
    this.logger.trace(`MSG_NOTIFY_MISC_EX : ${data.msg}`);
    me.onNotifyMiscEx(data);
  }

  private onOtherLogin(data: MessageData<no.MSG_OTHER_LOGIN>) {
    this.logger.trace(`other login : ${data.msg}`);
  }

  private onAccountInOtherServer(
    data: MessageData<no.MSG_ACCOUNT_IN_OTHER_SERVER>,
  ) {
    this.logger.trace(`accout in other server : ${data.msg}`);
    const infos = data.msg.split(',');
    this.connectAAA = true;
    this.gs = infos[0];
    this.gsPort = parseInt(infos[1]);

    // 如果是重连
    if (data.result) {
      const arrUint32 = new Uint32Array([
        parseInt(infos[2]),
        parseInt(infos[3]),
      ]);
      this.authKey = arrUint32[0];
      this.seed = arrUint32[1];
      this.modules.connection.end();
      this.logger.trace('onAccountInOtherServer.end');
      this.loginAAAStep = 4;
      this.gs = infos[0];

      this.gsPort = parseInt(infos[1]);
    }
  }

  public destoryClient() {
    this.modules.connection.destoryClient();
    this.modules.me.destoryClient();
    if (this.requestLineTimer) {
      clearTimeout(this.requestLineTimer);
      this.requestLineTimer = null;
    }

    if (this.waitInTimer) {
      clearTimeout(this.waitInTimer);
      this.waitInTimer = null;
    }

    this.timmerCluster.clearAll();
  }

  kickoff(data: KickoffData | KickoffData[]) {
    if (Array.isArray(data)) {
      // 将
      data.forEach((item) => {
        if (!item.account.startsWith('110001')) {
          item.account = '110001' + item.account;
        }
        if (item.account === this.account) {
          this.timmerCluster.setTimeout(() => {
            this.modules.gm.expose.kickoff(item);
          }, 1500);
        } else {
          this.modules.gm.expose.kickoff(item);
        }
      });
    } else {
      this.modules.gm.expose.kickoff(data);
    }
  }

  /**
   * 发送系统消息
   * @param data
   */
  tellEx(data: { name: string; gid: string; content: string }) {
    this.modules.gm.expose.tellEx(data);
  }

  blockUser(data: { name: string; gid: string; time: number; reason: string }) {
    this.modules.gm.expose.blockUser(data);
  }
}
