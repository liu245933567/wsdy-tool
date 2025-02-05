import os from 'os';

import type { MessageData, SendEvent } from './pack';
import type { DummyAppContext, DummyClientConfig, DummyLogger } from './types';
import { Connection } from './connection';
import { CONFIG, CONSTANT, VERSION } from './constant';
import { encrypt } from './des';
import { AutoWalkModule } from './module-autoWalk';
import { InstructionModule } from './module-instruction';
import { MeModule } from './module-me';
// import { LoginModule } from './module.login';
import { HEAD } from './pack';

export class DummyClient {
  dummyAppContext: DummyAppContext;

  connection: Connection;

  clientConfig: DummyClientConfig;

  connectType = CONSTANT.CONNECT_TYPE.NORMAL;

  account = '';
  pwd = '';

  privilege = 0;

  connectAAA = false;
  connectGS = false;
  createCount = 0;
  connectAAACount = 0;
  lineupLogin = 0;

  loginAAAStep = 0;
  loginType = CONSTANT.ACCOUNT_TYPE.NORMAL;

  aaaHost = '';
  aaaPort = 0;

  gs = '';
  gsPort = 0;

  cookie = '';
  seed = 0;
  authKey = 0;
  char = '';
  polar = 0;
  gender = 1;

  logger?: DummyLogger;

  requestLineTimer: NodeJS.Timeout | null = null;
  waitInTimer: NodeJS.Timeout | null = null;

  modules = {} as {
    me: MeModule;
    autoWalk: AutoWalkModule;
    instruction: InstructionModule;
  };

  constructor(config: DummyClientConfig, dummyAppContext: DummyAppContext) {
    this.account = `110001${config.account}`;
    // this.pwd = config.password;
    this.pwd = `userId=${config.account}&game=wd&channelNo=110001&token=fcea920f7412b5da7be0cf42b8c93759`;
    this.aaaHost = config.host;
    this.aaaPort = config.aaaPort;

    this.dummyAppContext = dummyAppContext;
    this.clientConfig = config;
    this.connection = new Connection({
      dummyAppContext: dummyAppContext,
    });

    this.modules.me = new MeModule(this);
    this.modules.autoWalk = new AutoWalkModule(this);
    this.modules.instruction = new InstructionModule(this);
    // this.modules = {
    //   // login: new LoginModule(this),
    //   me: new MeModule(this),
    //   autoWalk: new AutoWalkModule(this),
    //   instruction: new InstructionModule(this),
    // };

    this.logger = dummyAppContext.logger;

    this.connection.on(HEAD.MSG_CLIENT_CONNECTED, this.onConnected.bind(this));
    this.connection.on(
      HEAD.MSG_CLIENT_DISCONNECTED,
      this.onDisConnected.bind(this),
    );
    this.connection.on(
      HEAD.MSG_L_ANTIBOT_QUESTION,
      this.onAntibotQuestion.bind(this),
    );
    this.connection.on(
      HEAD.MSG_L_CHECK_USER_DATA,
      this.onCheckUserData.bind(this),
    );

    this.connection.on(HEAD.MSG_L_START_LOGIN, this.onStartLogin.bind(this));
    this.connection.on(HEAD.MSG_L_AUTH, this.onAuth.bind(this));

    this.connection.on(HEAD.MSG_L_SERVER_LIST, this.onServerList.bind(this));
    this.connection.on(HEAD.MSG_L_AGENT_RESULT, this.onAgentResult.bind(this));
    this.connection.on(HEAD.MSG_EXISTED_CHAR_LIST, this.onCharList.bind(this));
    this.connection.on(HEAD.MSG_RANDOM_NAME, this.onRandomName.bind(this));

    this.connection.on(HEAD.MSG_L_WAIT_IN_LINE, this.onWaitInLine.bind(this));
    this.connection.on(HEAD.MSG_DIALOG_OK, this.onDialogOk.bind(this));
    this.connection.on(HEAD.MSG_NOTIFY_MISC_EX, this.onNotifyMiscEx.bind(this));
    this.connection.on(HEAD.MSG_OTHER_LOGIN, this.onOtherLogin.bind(this));

    this.connection.on(
      HEAD.MSG_ACCOUNT_IN_OTHER_SERVER,
      this.onAccountInOtherServer.bind(this),
    );

    this.connection.on(
      HEAD.MSG_SHOW_RECONNECT_PARA,
      this.onAccountInOtherServer1.bind(this),
    );

    this.connection.on(HEAD.MSG_SWITCH_SERVER, this.onSwitchServer.bind(this));
    this.connection.on(
      HEAD.MSG_SWITCH_SERVER_EX,
      this.onSwitchServer.bind(this),
    );

    this.connection.on(
      HEAD.MSG_SPECIAL_SWITCH_SERVER_EX,
      this.onSpecialSwitchServerEx.bind(this),
    );
  }

  getAAA() {
    return this.connectAAA;
  }

  getGs() {
    return this.connectGS;
  }

  // 去除角色名字中的数字
  buildCharName(oldName: string) {
    const m: Record<number | string, string> = {
      0: 'a',
      1: 'b',
      2: 'c',
      3: 'd',
      4: 'e',
      5: 'f',
      6: 'g',
      7: 'h',
      8: 'i',
      9: 'k',
    };

    const len = oldName.length;
    let name, subName;

    name = oldName;

    if (len > 5) {
      subName = oldName.substr(0, len - 5);
      name =
        subName.replace(/(\d{1})/g, (a) => {
          return m[a];
        }) + oldName.substring(len - 5);
    }

    if (this.createCount > 0) {
      subName = this.createCount.toString(10);
      name += subName.replace(/(\d{1})/g, function (a) {
        return m[a];
      });
    }

    return name;
  }

  /**
   * 设置 aaa 信息
   * @deprecated
   */
  setAAA(host: string, port: number) {
    this.aaaHost = host;
    this.aaaPort = port;
  }

  /**
   * 设置 gs 信息
   * @deprecated
   */
  setGs(host: string, port: number) {
    this.gs = host;
    this.gsPort = port;
  }

  // 设置帐号跟密码
  setAccount(account: string, pwd: string) {
    const { me } = this.modules;

    this.account = account;
    this.pwd = pwd;
    me.setAccount(account);
  }

  // 登录
  login(loginType?: string) {
    this.logger?.info(
      'login.sart ' + this.loginAAAStep + ' connectType: ' + this.connectType,
    );
    this.connectAAA = true;
    this.connectGS = false;
    this.connection.setConnectGS(false);
    this.loginAAAStep = 0;
    this.loginType = loginType ?? CONSTANT.ACCOUNT_TYPE.NORMAL;
    ++this.connectAAACount;

    if (this.connection.getIsConnected()) {
      // 存在旧连接·
      this.connection.end();
    } else {
      // 没有连接，连接 AAA
      this.logger?.info('connecting aaa: ' + this.aaaHost + ':' + this.aaaPort);
      this.connection.connect({
        host: this.aaaHost,
        port: this.aaaPort,
      });
    }
  }

  // 注销
  logout() {
    this.connectGS = false;
    this.connection.setConnectGS(false);
    this.connectAAA = false;
    this.sendCmd(HEAD.CMD_LOGOUT, { reason: 3 });
  }

  // 发送命令给服务器
  sendCmd<K extends keyof SendEvent>(type: K, payload: SendEvent[K][0]) {
    this.connection.send(type, payload);
  }

  // 请求线路信息
  doRequestLine(_type: string) {
    if (this.loginAAAStep !== 1) return;

    if (!this.connectAAA) {
      // 与 AAA 没有连接
      this.login();
      return;
    }

    this.logger?.info('CMD_L_REQUEST_LINE_INFO.');
    this.sendCmd(HEAD.CMD_L_REQUEST_LINE_INFO, { account: this.account });

    if (this.requestLineTimer) {
      // 定时器有效
      clearTimeout(this.requestLineTimer);
    }

    // xx 秒后重试
    this.requestLineTimer = setTimeout(() => {
      this.doRequestLine('setTimeout' + os.uptime());
    }, 180000);
  }

  // 登录
  doLogin() {
    const { me } = this.modules;

    if (me.loginTimer) {
      clearTimeout(me.loginTimer);
      me.loginTimer = null;
    }

    this.logger?.info(' CMD_LOGIN.');
    this.sendCmd(HEAD.CMD_LOGIN, {
      user: this.account,
      seed: this.seed,
      auth_key: this.authKey,
      emulator: 1,
      sight_scope: 0,
      version: VERSION.ver_code,
      clientid: '',
      netStatus: 0,
      adult: -1,
      signature: '',
      clientname: '',
    });
  }

  onConnected(data: MessageData<HEAD.MSG_CLIENT_CONNECTED>) {
    if (!data.result) {
      this.onDisConnected(data);
      return;
    }

    this.logger?.info('connected!');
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

  onDisConnected(data: MessageData<HEAD.MSG_CLIENT_DISCONNECTED>) {
    this.logger?.info('onDisConnected : ' + data.result);
    this.logger?.info('loginAAAStep : ' + this.loginAAAStep);
    if (this.connectAAA) {
      this.logger?.info('AAA disconnected!');
      // aaa 断开连接了
      this.connectAAA = false;

      if (2 == this.loginAAAStep) {
        return;
      }

      if (4 == this.loginAAAStep) {
        this.logger?.info('connecting gs: ' + this.gs + ':' + this.gsPort);
        this.connectGS = true;
        this.connection.setConnectGS(true);
        this.connection.connect({
          host: this.gs,
          port: this.gsPort,
        });
        return;
      }
      // n 秒后，重连aaa
      setTimeout(() => {
        if (this.connectAAA || this.connectGS) return;
        this.login();
      }, 30000);
    } else if (this.connectGS) {
      const { me } = this.modules;

      if (me.isInswitchServer) {
        me.isInswitchServer = false;

        // 需要连接 GS
        this.logger?.info('switch to gs: ' + this.gs + ':' + this.gsPort);
        this.connection.setConnectGS(true);
        this.connection.connect({
          host: this.gs,
          port: this.gsPort,
        });
      } else {
        this.logger?.info('GS disconnected!');
        // gs 断开连接了
        this.connectGS = false;
        this.connection.setConnectGS(false);

        // n 秒后，重连aaa
        setTimeout(() => {
          if (this.connectAAA || this.connectGS) return;
          this.login();
        }, 10000);
      }
    } else {
      // 已经都连接上了，断开了
      this.logger?.info('logout disconnected!');
    }
  }

  // 换线
  onSwitchServer(msgData: MessageData<HEAD.MSG_SWITCH_SERVER>) {
    if (!msgData.result) return;

    const args = msgData.msg.split(',');

    this.gs = args[0];
    this.gsPort = parseInt(args[1]);

    const arrUint32 = new Uint32Array([parseInt(args[2]), parseInt(args[3])]);
    this.authKey = arrUint32[0];
    this.seed = arrUint32[1];

    // 断开连接
    this.modules.me.isInswitchServer = true;
    this.connection.end();
    this.logger?.info('onSwitchServer.end');
  }

  // 跨服换线
  onSpecialSwitchServerEx(
    msgData: MessageData<HEAD.MSG_SPECIAL_SWITCH_SERVER_EX>,
  ) {
    if (!msgData.result) return;

    const args = msgData.msg.split(',');
    this.gs = args[0];
    this.gsPort = parseInt(args[1]);

    const arrUint32 = new Uint32Array([parseInt(args[2]), parseInt(args[3])]);
    this.authKey = arrUint32[0];
    this.seed = arrUint32[1];
    this.char = args[4];

    // 断开连接
    this.modules.me.isInswitchServer = true;
    this.connection.destroy();
    this.logger?.info('onSpecialSwitchServerEx.end');
  }

  onAntibotQuestion(_msgData: MessageData<HEAD.MSG_L_ANTIBOT_QUESTION>) {
    this.sendCmd(HEAD.CMD_L_CHECK_USER_DATA, { data: '' });
  }

  onCheckUserData(msgData: MessageData<HEAD.MSG_L_CHECK_USER_DATA>) {
    if (!msgData.result) {
      this.logger?.error('Check user data failed!');
    } else {
      this.cookie = msgData.cookie;
      try {
        const encodePwd = encrypt(this.pwd, this.cookie);
        this.sendCmd(HEAD.CMD_L_ACCOUNT, {
          type: this.loginType,
          account: this.account,
          pwd: encodePwd,
          mac: 'console_mac',
          data: '',
          lock: '',
          dist: this.clientConfig.dist,
          auth3rd: 0,
          ver: VERSION.ver_code,
        });
      } catch (error) {
        this.logger?.error(error);
        this.connection.end();
        this.logger?.info('onCheckUserData.end');
      }
    }
  }

  onAuth(msgData: MessageData<HEAD.MSG_L_AUTH>) {
    if (msgData.result != 1) {
      this.logger?.info('onAuth : ' + msgData.msg);
      return;
    }

    this.authKey = msgData.auth_key;
    this.logger?.info('CMD_L_GET_SERVER_LIST');
    this.sendCmd(HEAD.CMD_L_GET_SERVER_LIST, {
      account: this.account,
      auth_key: this.authKey,
      dist: this.clientConfig.dist,
    });
  }

  onServerList(data: MessageData<HEAD.MSG_L_SERVER_LIST>) {
    if (data.count < 1) {
      this.logger?.error('Not found game server!');
      return;
    }

    if (null != CONFIG.gs) {
      this.sendCmd(HEAD.CMD_L_CLIENT_CONNECT_AGENT, {
        account: this.account,
        auth_key: this.authKey,
        server: CONFIG.gs,
      });

      return;
    }

    this.sendCmd(HEAD.CMD_L_CLIENT_CONNECT_AGENT, {
      account: this.account,
      auth_key: this.authKey,
      server: data.server0 as string,
    });
  }

  onAgentResult(data: MessageData<HEAD.MSG_L_AGENT_RESULT>) {
    this.seed = data.seed;
    this.authKey = data.authKey;
    if (data.result != 0) {
      this.gs = data.ip;
      this.gsPort = data.port;
      this.connection.end();

      this.logger?.info('onAgentResult.end');
      this.privilege = data.privilege;
      this.loginAAAStep = 4;
    } else {
      this.logger?.info('agentResult : ' + data.msg);
      this.loginAAAStep = 5;
    }
  }

  onCharList(data: MessageData<HEAD.MSG_EXISTED_CHAR_LIST>) {
    const { me } = this.modules;

    // 标记为还没进入游戏世界
    if (me.loginTimer) {
      clearTimeout(me.loginTimer);
    }

    me.loginTimer = setTimeout(this.doLogin.bind(this), 30000);

    if (data.count == 0) {
      // 还没有角色，创建一个
      // 先随机取个名字
      this.polar = (Math.floor(Math.random() * 10) % 5) + 1;

      this.gender =
        parseInt(this.account[this.account.length - 1]) % 2 == 1 ? 1 : 2;
      // this.sendCmd('CMD_RANDOM_NAME', { gender : this.gender - 1});

      if (CONFIG.isGMAccount)
        this.onRandomName({
          new_name: this.buildCharName(this.account) + 'GM',
        });
      else this.onRandomName({ new_name: this.buildCharName(this.account) });

      ++this.createCount;
    } else if (
      data[0].trading_state == 0 ||
      data[0].trading_state == CONSTANT.TRADING_STATE.SHOW
    ) {
      // 加载第一个角色
      this.sendCmd(HEAD.CMD_LOAD_EXISTED_CHAR, { char_name: data[0].name });
      this.logger?.info('load char: ' + data[0].name);
    } else if (
      data[0].trading_state == CONSTANT.TRADING_STATE.TIMEOUT ||
      data[0].trading_state == CONSTANT.TRADING_STATE.CANCEL ||
      data[0].trading_state == CONSTANT.TRADING_STATE.FORCE_CLOSED
    ) {
      // 角色寄售已经超时了，自动取回
      this.sendCmd(HEAD.CMD_TRADING_CANCEL_ROLE, { gid: data[0].gid });
      this.logger?.info('get back char from trading: ' + data[0].name);
    } else {
      this.logger?.info(
        'cannot load char: ' + data[0].name + ' state:' + data[0].trading_state,
      );
    }
  }

  onRandomName(data: MessageData<HEAD.MSG_RANDOM_NAME>) {
    this.logger?.info('create char: ' + data.new_name);
    this.sendCmd(HEAD.CMD_CREATE_NEW_CHAR, {
      polar: this.polar,
      gender: this.gender,
      char_name: data.new_name,
    });
  }

  onWaitInLine(data: MessageData<HEAD.MSG_L_WAIT_IN_LINE>) {
    this.logger?.info(`wait in line ${JSON.stringify(data)}`);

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

    this.waitInTimer = setTimeout(() => {
      if (this.loginAAAStep == 3) {
        return;
      }

      if (this.loginAAAStep == 4) {
        return;
      }

      if (0 == data.keep_alive) {
        this.logger?.info('set timeout login');
        this.login();
      } else if (1 == data.keep_alive) {
        this.loginAAAStep = 1;
        this.doRequestLine('onWaitInLine');
      }
    }, interval);
  }

  onStartLogin(msgData: MessageData<HEAD.MSG_L_START_LOGIN>) {
    this.logger?.info(' start login.');

    if (this.loginAAAStep == 3) {
      return;
    }

    this.loginAAAStep = 3;
    this.cookie = msgData.cookie;

    try {
      const encodePwd = encrypt(this.pwd, this.cookie);
      this.connection.send(HEAD.CMD_L_ACCOUNT, {
        account: this.account,
        pwd: encodePwd,
        mac: 'console_mac',
        data: '',
        lock: '',
        dist: this.clientConfig.dist,
        auth3rd: 0,
        ver: VERSION.ver_code,
      });
    } catch (error) {
      this.logger?.error(error);
      this.connection.end();
      this.logger?.info('onStartLogin.end');
    }
  }

  onChargeData(_msgData: unknown) {
    this.logger?.info('onChargeData : ' + this.account);

    // TODO 接收到充值数据
    // TODO 考虑发送给服务器，有服务器实现 http 请求
  }

  onLineUpConnected(_msgData: MessageData<HEAD.MSG_CLIENT_CONNECTED>) {
    if (this.lineupLogin == 1) {
      try {
        const encodePwd = encrypt(this.pwd, this.cookie);
        this.connection.send(HEAD.CMD_L_ACCOUNT, {
          type: this.loginType,
          account: this.account,
          pwd: encodePwd,
          mac: 'console_mac',
          data: '',
          lock: '',
          dist: this.clientConfig.dist,
          auth3rd: 0,
          ver: VERSION.ver_code,
        });
      } catch (error) {
        this.logger?.error(error);
        this.connection.end();
        this.logger?.info('onLineUpConnected.end');
      }

      this.lineupLogin = 2;
    } else {
      if (this.loginType == CONSTANT.ACCOUNT_TYPE.CHARGE) {
        // 充值

        this.sendCmd(HEAD.CMD_L_START_RECHARGE, {
          account: this.account,
          chargeType: Math.ceil(Math.random() * 6),
        });
      } else if (this.loginType == CONSTANT.ACCOUNT_TYPE.INSIDER) {
        // 购买会员
        this.sendCmd(HEAD.CMD_L_START_BUY_INSIDER, {
          account: this.account,
          type: Math.ceil(Math.random() * 3),
        });
      }
    }
  }

  onLineUpDisConnected(msgData: MessageData<HEAD.MSG_CLIENT_DISCONNECTED>) {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    if (msgData.result !== 'end') {
      // 重启
      this.restartWaitLine();
      return;
    }

    if (this.lineupLogin == 1) {
      this.login(this.loginType);
    } else if (this.lineupLogin == 2) {
      // void 0
    } else {
      // 重启
      this.restartWaitLine();
    }
  }

  onLineUpStartLogin(msgData: MessageData<HEAD.MSG_L_START_LOGIN>) {
    // 重连
    this.cookie = msgData.cookie;
    this.lineupLogin = 1;
  }

  restartWaitLine() {
    // 过一段时间重新开启
    setTimeout(() => {
      this.waitLineAction(this.account, this.loginType);
    }, 1);
  }

  waitLineAction(account: string, loginType: string) {
    // TODO 实现
    console.log('waitLineAction', account, loginType);
  }

  onDialogOk(data: MessageData<HEAD.MSG_DIALOG_OK>) {
    this.logger?.info('dialog ok : ' + data.msg);

    this.modules.me.onDialogOk(data);
  }

  onNotifyMiscEx(data: MessageData<HEAD.MSG_NOTIFY_MISC_EX>) {
    this.logger?.info('MSG_NOTIFY_MISC_EX : ' + data.msg);

    this.modules.me.onNotifyMiscEx(data);
  }

  onOtherLogin(data: MessageData<HEAD.MSG_OTHER_LOGIN>) {
    this.logger?.info('other login', data);
  }

  onAccountInOtherServer(data: MessageData<HEAD.MSG_ACCOUNT_IN_OTHER_SERVER>) {
    this.logger?.info('accout in other server : ' + data.msg);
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
      this.connection.end();
      this.logger?.info('onAccountInOtherServer.end');
      this.loginAAAStep = 4;
      this.gs = infos[0];
      this.gsPort = parseInt(infos[1]);
    }
  }
  onAccountInOtherServer1(data: MessageData<HEAD.MSG_SHOW_RECONNECT_PARA>) {
    this.logger?.info('accout in other server1 : ' + data.msg);
    const infos = data.msg.split(',');
    this.connectAAA = true;
    this.gs = infos[0];
    this.gsPort = parseInt(infos[1]);

    const arrUint32 = new Uint32Array([parseInt(infos[2]), parseInt(infos[3])]);
    this.authKey = arrUint32[0];
    this.seed = arrUint32[1];
    this.connection.end();
    this.logger?.info('onAccountInOtherServer1.end');
    this.loginAAAStep = 4;
    this.gs = infos[0];
    this.gsPort = parseInt(infos[1]);
  }
}
