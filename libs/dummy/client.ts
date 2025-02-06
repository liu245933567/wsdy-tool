import crypto from 'node:crypto';
import os from 'node:os';

import type { MessageData } from './pack';
import type { DummyAppContext, DummyClientConfig, DummyLogger } from './types';
import { Connection } from './connection.module';
import { CONSTANT, VERSION } from './constant';
import { encrypt } from './des';
import { Me } from './me.module';
import { no } from './pack';

// function getRandomName() {
//   // let maleRawData = fs.readFileSync(path.join(__dirname, 'name.json'));
//   // console.log(maleRawData,'maleRawData')
//   let maleRawData1 = fs.readFileSync('./name.json');
//   var arr = JSON.parse(maleRawData1)
//   var chineseString = arr.toString()
//   const minLength = 2;
//   const maxLength = 6;
//   const nameLength = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
//   const startIndex = Math.floor(Math.random() * (chineseString.length - nameLength));
//   return chineseString.substr(startIndex, nameLength);
// }

interface DummyClientProps {
  clusterContext: DummyAppContext;
  clientConfig: DummyClientConfig;
  connectType?: 1 | 2;
}

export class DummyClient {
  modules = {} as {
    connection: Connection;
    me: Me;
  };

  logger?: DummyLogger;

  polar = 1;
  gender = 1;

  connectType = 1;
  connectAAA = false;
  connectGS = false;
  createCount = 0;
  connectAAACount = 0;
  lineupLogin = 0;

  loginAAAStep = 0;
  loginType = 'normal';

  clientConfig: DummyClientConfig;
  clusterContext: DummyAppContext;

  account: string;
  privilege = 0;
  seed = 0;
  authKey = 0;
  cookie = '';
  char = '';

  requestLineTimer: NodeJS.Timeout | null = null;
  waitInTimer: NodeJS.Timeout | null = null;

  gs = '';
  gsPort = 0;

  constructor(private props: DummyClientProps) {
    this.clientConfig = props.clientConfig;
    this.clusterContext = props.clusterContext;
    this.logger = props.clusterContext.logger;

    this.account = this.clientConfig.account;

    const connection = new Connection(this);
    this.modules.connection = connection;
    this.modules.me = new Me(this);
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

  getAAA() {
    return this.connectAAA;
  }

  getGs() {
    return this.connectGS;
  }

  //去除角色名字中的数字
  // buildCharName(oldName) {
  //   var m = {
  //     0   : 'a',
  //     1   : 'b',
  //     2   : 'c',
  //     3   : 'd',
  //     4   : 'e',
  //     5   : 'f',
  //     6   : 'g',
  //     7   : 'h',
  //     8   : 'i',
  //     9   : 'k',
  //   };
  //
  //   var len = oldName.length;
  //   var name, subName;
  //
  //   name = oldName;
  //
  //   if (len > 5)
  //   {
  //     subName = oldName.substr(0, len - 5);
  //     name = subName.replace(/(\d{1})/g, function(a) {
  //       return m[a];
  //     }) + oldName.substring(len - 5);
  //   }
  //
  //   if (this.createCount > 0)
  //   {
  //     subName = this.createCount.toString(10);
  //     name += subName.replace(/(\d{1})/g, function(a) {
  //       return m[a];
  //     });
  //   }
  //
  //   return name;
  // }
  // buildCharName(gender) {
  //   let names = [];
  //   if (gender === 1) {
  //     names = cfg.maleNames;
  //   } else if (gender === 2) {
  //     names = cfg.femaleNames;
  //   }

  //   if (names.length === 0) {
  //     return 'DefaultName';
  //   }

  //   let randomIndex = Math.floor(Math.random() * names.length);
  //   let randomName = names[randomIndex];
  //   return randomName;
  // }

  // 设置帐号跟密码
  // TODO: 补全 me 的 account
  // setAccount(account, pwd) {
  //   this.account = account;
  //   this.pwd = pwd;
  //   this.me.setAccount(account);
  // }

  /** 登录 */
  login(loginType?: string) {
    // this.log = Log.create(cfg.logPath, account);
    const { connection } = this.modules;
    const { host, aaaPort } = this.clientConfig;

    this.logger?.info(
      'login.sart ' + this.loginAAAStep + ' connectType: ' + this.connectType,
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
      this.logger?.info(`connecting aaa: ${host}:${aaaPort}`);
      connection.connect(host, aaaPort);
    }
  }

  /** 注销 */
  logout() {
    const { connection } = this.modules;
    this.connectGS = false;
    connection.setConnectGS(false);
    this.connectAAA = false;
    connection.sendCmd(no.CMD_LOGOUT, { reason: 3 });
  }

  /** 请求线路信息 */
  doRequestLine(_type: string) {
    if (1 != this.loginAAAStep) return;

    if (!this.connectAAA) {
      // 与 AAA 没有连接
      this.login();
      return;
    }

    const { connection } = this.modules;

    this.logger?.info('CMD_L_REQUEST_LINE_INFO.');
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

  // 登录
  doLogin() {
    // TODO: 补全 me
    // if (this.me.loginTimer) {
    //   clearTimeout(this.me.loginTimer);
    //   this.me.loginTimer = 0;
    // }

    const { connection } = this.modules;

    this.logger?.info('CMD_LOGIN.');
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

  onConnected(data: MessageData<no.MSG_CLIENT_CONNECTED>) {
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

  onDisConnected(data: MessageData<no.MSG_CLIENT_DISCONNECTED>) {
    this.logger?.info('onDisConnected : ' + data.result);
    this.logger?.info('loginAAAStep : ' + this.loginAAAStep);

    const { connection, me } = this.modules;

    if (this.connectAAA) {
      this.logger?.info('AAA disconnected!');

      // aaa 断开连接了
      this.connectAAA = false;

      if (2 === this.loginAAAStep) {
        return;
      }

      if (4 === this.loginAAAStep) {
        this.logger?.info('connecting gs: ' + this.gs + ':' + this.gsPort);
        this.connectGS = true;
        connection.setConnectGS(true);
        connection.connect(this.gs, this.gsPort);
        return;
      }

      // n 秒后，重连aaa
      setTimeout(() => {
        if (this.connectAAA || this.connectGS) return;
        this.login();
      }, 30000);
    } else if (this.connectGS) {
      if (me.isInswitchServer) {
        me.isInswitchServer = false;

        // 需要连接 GS
        this.logger?.info('switch to gs: ' + this.gs + ':' + this.gsPort);
        connection.setConnectGS(true);
        connection.connect(this.gs, this.gsPort);
      } else {
        this.logger?.info('GS disconnected!');

        // gs 断开连接了
        this.connectGS = false;
        connection.setConnectGS(false);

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

  /** 换线 */
  onSwitchServer(msgData: MessageData<no.MSG_SWITCH_SERVER>) {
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
    this.logger?.info('onSwitchServer.end');
  }

  /** 跨服换线 */
  onSpecialSwitchServerEx(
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
    this.logger?.info('onSpecialSwitchServerEx.end');
  }

  onAntibotQuestion(_msgData: MessageData<no.MSG_L_ANTIBOT_QUESTION>) {
    this.modules.connection.sendCmd(no.CMD_L_CHECK_USER_DATA, { data: '' });
  }

  onCheckUserData(msgData: MessageData<no.MSG_L_CHECK_USER_DATA>) {
    const { connection } = this.modules;
    const { dist } = this.clientConfig;

    if (!msgData.result) {
      this.logger?.error('Check user data failed!');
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
            this.logger?.error(error);
            connection.end();
            this.logger?.info('onCheckUserData.end');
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

  onAuth(data: MessageData<no.MSG_L_AUTH>) {
    const { connection } = this.modules;

    if (data.result != 1) {
      this.logger?.error('onAuth : ' + data.msg);
      return;
    }

    this.authKey = data.auth_key;
    this.logger?.info('CMD_L_GET_SERVER_LIST');

    connection.sendCmd(no.CMD_L_GET_SERVER_LIST, {
      account: this.account,
      auth_key: this.authKey,
      dist: this.clientConfig.dist,
    });
  }

  onServerList(data: MessageData<no.MSG_L_SERVER_LIST>) {
    const { connection } = this.modules;
    const { defaultGs } = this.clientConfig;

    if (data.count < 1) {
      this.logger?.error('Not found game server!');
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

  onAgentResult(data: MessageData<no.MSG_L_AGENT_RESULT>) {
    this.seed = data.seed;
    this.authKey = data.authKey;
    this.privilege = data.privilege;

    const { connection } = this.modules;
    if (data.result != 0) {
      this.gs = data.ip;

      this.gsPort = data.port;
      connection.end();

      this.logger?.info('onAgentResult.end');

      this.loginAAAStep = 4;
    } else {
      this.logger?.error('agentResult : ' + data.msg);
      this.loginAAAStep = 5;
    }
  }

  onCharList(data: MessageData<no.MSG_EXISTED_CHAR_LIST>) {
    const { connection, me } = this.modules;
    const { genCharName } = this.clusterContext;

    // 标记为还没进入游戏世界
    if (me.loginTimer) {
      clearTimeout(me.loginTimer);
    }

    me.loginTimer = setTimeout(this.doLogin.bind(this), 30000);

    if (data.count === 0) {
      this.polar = (Math.floor(Math.random() * 10) % 5) + 1;
      this.gender =
        parseInt(this.account[this.account.length - 1]) % 2 == 1 ? 1 : 2;
      //let randomName = this.buildCharName(this.gender);
      connection.sendCmd(no.CMD_RANDOM_NAME, { gender: this.gender - 1 }); //服务端方法
      this.onRandomName(
        genCharName({
          gender: this.gender,
          account: this.account,
        }),
      ); //服务端方法

      // let randomName =  getRandomName()
      // this.onRandomName(1, { new_name: randomName });
      ++this.createCount;
    } else if (
      data[0].trading_state == 0 ||
      data[0].trading_state == CONSTANT.TRADING_STATE.SHOW
    ) {
      // 加载第一个角色
      connection.sendCmd(no.CMD_LOAD_EXISTED_CHAR, { char_name: data[0].name });
      this.logger?.info('load char: ' + data[0].name);
    } else if (
      data[0].trading_state == CONSTANT.TRADING_STATE.TIMEOUT ||
      data[0].trading_state == CONSTANT.TRADING_STATE.CANCEL ||
      data[0].trading_state == CONSTANT.TRADING_STATE.FORCE_CLOSED
    ) {
      // 角色寄售已经超时了，自动取回
      connection.sendCmd(no.CMD_TRADING_CANCEL_ROLE, { gid: data[0].gid });
      this.logger?.info('get back char from trading: ' + data[0].name);
    } else {
      this.logger?.info(
        'cannot load char: ' + data[0].name + ' state:' + data[0].trading_state,
      );
    }
  }

  onRandomName(data: MessageData<no.MSG_RANDOM_NAME>) {
    const { connection } = this.modules;
    this.logger?.info('create char: ' + data.new_name);
    connection.sendCmd(no.CMD_CREATE_NEW_CHAR, {
      polar: this.polar,
      gender: this.gender,
      char_name: data.new_name,
    });
  }

  onWaitInLine(data: MessageData<no.MSG_L_WAIT_IN_LINE>) {
    this.logger?.info(' wait in line : ' + data.line_name);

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

  onStartLogin(data: MessageData<no.MSG_L_START_LOGIN>) {
    this.logger?.info(' start login.');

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
          this.logger?.error(JSON.stringify(error));
          connection.end();
          this.logger?.info('onStartLogin.end');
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

  onChargeData(_data: MessageData<no.MSG_L_CHARGE_DATA>) {
    this.logger?.info('onChargeData : ' + this.account);

    // TODO 接收到充值数据
    // TODO 考虑发送给服务器，有服务器实现 http 请求
  }

  onLineUpConnected(_data: MessageData<no.MSG_CLIENT_CONNECTED>) {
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
            this.logger?.error(JSON.stringify(error));
            connection.end();
            this.logger?.info('charge onConnected.end');
          } else {
            this.logger?.info('charge CMD_L_ACCOUNT');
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

  onLineUpDisConnected(msgData: MessageData<no.MSG_CLIENT_DISCONNECTED>) {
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

  onLineUpStartLogin(msgData: MessageData<no.MSG_L_START_LOGIN>) {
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

  waitLineAction(_account: string, _loginType: string) {
    // TODO: 完善
    void 0;
  }

  onDialogOk(data: MessageData<no.MSG_DIALOG_OK>) {
    const { me } = this.modules;
    this.logger?.info('dialog ok : ' + data.msg);

    me.onDialogOk(data);
  }

  onNotifyMiscEx(data: MessageData<no.MSG_NOTIFY_MISC_EX>) {
    const { me } = this.modules;
    this.logger?.info('MSG_NOTIFY_MISC_EX : ' + data.msg);
    me.onNotifyMiscEx(data);
  }

  onOtherLogin(data: MessageData<no.MSG_OTHER_LOGIN>) {
    this.logger?.info('other login : ' + data.msg);
  }

  onAccountInOtherServer(data: MessageData<no.MSG_ACCOUNT_IN_OTHER_SERVER>) {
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
      this.modules.connection.end();
      this.logger?.info('onAccountInOtherServer.end');
      this.loginAAAStep = 4;
      this.gs = infos[0];

      this.gsPort = parseInt(infos[1]);
    }
  }
}
