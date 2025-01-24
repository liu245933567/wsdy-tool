import type { DummyClient } from './client';
import type { MessageData } from './pack';
import { HEAD } from './pack';
import type { DummyLogger } from './types';

enum LoginStatus {
  NONE,
  CONNECTED_AAA,
  CONNECTED_GS,
}

interface LoginModuleState {
  status: LoginStatus;
  connectAAA: boolean;
  loginAAAStep: number;
  connectGS: boolean;

  gsPort?: number;
}

export class LoginModule {
  state: LoginModuleState = {
    status: LoginStatus.NONE,
    connectAAA: false,
    connectGS: false,
    loginAAAStep: 0,
  };

  logger?: DummyLogger;

  constructor(private parent: DummyClient) {
    parent.connection.on(
      HEAD.MSG_CLIENT_CONNECTED,
      this.onConnected.bind(this),
    );
  }

  onConnected(data: MessageData[HEAD.MSG_CLIENT_CONNECTED]) {
    if (!data.result) {
      this.onDisConnected(data);
      return;
    }

    this.logger?.info('connected!');
    if (this.state.connectAAA) {
      // 连接 AAA 成功
      this.state.loginAAAStep = 1;

      // 请求队列信息
      this.doRequestLine('onConnected');
    } else {
      // 连接 gs 成功
      this.doLogin();
    }
  }

  onDisConnected(data: MessageData[HEAD.MSG_CLIENT_DISCONNECTED]) {
    this.logger?.info('onDisConnected : ' + data.result);
    this.logger?.info('loginAAAStep : ' + this.state.loginAAAStep);

    if (this.state.connectAAA) {
      this.logger?.info('AAA disconnected!');

      // aaa 断开连接了
      this.state.connectAAA = false;

      if (2 == this.state.loginAAAStep) {
        return;
      }

      if (4 == this.state.loginAAAStep) {
        const { host } = this.parent.clientConfig;
        if (!this.state.gsPort) {
          return;
        }
        this.logger?.info('connecting gs: ' + host + ':' + this.state.gsPort);
        this.state.connectGS = true;
        this.parent.connection.connect({
          host,
          port: this.state.gsPort,
        });
        return;
      }

      // n 秒后，重连aaa
      setTimeout(() => {
        if (this.state.connectAAA || this.state.connectGS) return;

        this.login();
      }, 30000);
    } else if (this.state.connectGS) {
      if (this.me.isInswitchServer) {
        this.me.isInswitchServer = false;

        // 需要连接 GS
        this.trace('switch to gs: ' + this.gs + ':' + this.gsPort);
        this.connection.setConnectGS(true);
        this.connection.connect(this.gs, this.gsPort);
      } else {
        this.trace('GS disconnected!');

        // gs 断开连接了
        this.connectGS = false;
        this.connection.setConnectGS(false);

        // n 秒后，重连aaa
        setTimeout(function () {
          if (obj.connectAAA || obj.connectGS) return;

          obj.login();
        }, 10000);
      }
    } else {
      // 已经都连接上了，断开了
      this.trace('logout disconnected!');
    }
  }
}
