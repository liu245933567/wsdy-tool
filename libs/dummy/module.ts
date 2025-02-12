import type { DummyClient } from './client';
import type { DummyLogger } from './types';

export class ClientModule {
  logger: DummyLogger;

  constructor(public readonly parent: DummyClient) {
    this.logger = parent.logger;
  }

  public setTimeout(fn: () => void, ms: number) {
    return this.parent.timmerCluster.setTimeout(fn, ms);
  }

  public clearTimeout(key: NodeJS.Timeout | string) {
    return this.parent.timmerCluster.clearTimeout(key);
  }

  public setInterval(fn: () => void, ms: number) {
    return this.parent.timmerCluster.setInterval(fn, ms);
  }

  public clearInterval(key: NodeJS.Timeout | string) {
    return this.parent.timmerCluster.clearInterval(key);
  }
}
