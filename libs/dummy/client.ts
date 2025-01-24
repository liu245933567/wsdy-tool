import type { DummyAppContext, DummyClientConfig } from './types';
import { Connection } from './connection';
import { MeModule } from './module-me';
import { LoginModule } from './module.login';

export class DummyClient {
  dummyAppContext: DummyAppContext;

  connection: Connection;

  clientConfig: DummyClientConfig;

  modules = {
    login: new LoginModule(this),
    me: new MeModule(this),
  };

  constructor(config: DummyClientConfig, dummyAppContext: DummyAppContext) {
    this.dummyAppContext = dummyAppContext;
    this.clientConfig = config;
    this.connection = new Connection({
      dummyAppContext: dummyAppContext,
    });
  }
}
