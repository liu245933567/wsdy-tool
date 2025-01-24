import type { DummyAppContext, DummyClientConfig } from './types';
import { Connection } from './connection';
import { AutoWalkModule } from './module-autoWalk';
import { InstructionModule } from './module-instruction';
import { MeModule } from './module-me';
import { LoginModule } from './module.login';

export class DummyClient {
  dummyAppContext: DummyAppContext;

  connection: Connection;

  clientConfig: DummyClientConfig;

  modules = {
    login: new LoginModule(this),
    me: new MeModule(this),
    autoWalk: new AutoWalkModule(this),
    instruction: new InstructionModule(this),
  };

  constructor(config: DummyClientConfig, dummyAppContext: DummyAppContext) {
    this.dummyAppContext = dummyAppContext;
    this.clientConfig = config;
    this.connection = new Connection({
      dummyAppContext: dummyAppContext,
    });
  }
}
