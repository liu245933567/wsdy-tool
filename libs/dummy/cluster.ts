import { DummyClient } from './client';
import type { DummyAppContext, DummyClientConfig } from './types';

export interface DummyClusterOptions extends DummyAppContext {}

export class DummyCluster {
  private clientMap = new Map<
    string,
    {
      instance: DummyClient;
      config: DummyClientConfig;
    }
  >();

  dummyAppContext: DummyAppContext;

  constructor(options: DummyClusterOptions) {
    this.dummyAppContext = options;
  }

  /**
   * 添加终端
   * @param config
   */
  addClient(config: DummyClientConfig) {
    const { id } = config;

    if (this.clientMap.has(config.id)) {
      throw new Error(`终端 ${config.id} 已存在`);
    }

    this.clientMap.set(id, {
      instance: new DummyClient(config, this.dummyAppContext),
      config,
    });
  }

  removeClient(id: string) {
    this.dummyAppContext.logger?.info(`移除终端: ${id}`);
    this.clientMap.delete(id);
  }

  /**
   * 查询同一 aaa 端口下的终端
   */
  queryClientGroup(config: Pick<DummyClientConfig, 'aaaPort' | 'host'>) {
    const result = [...this.clientMap.values()].filter((item) => {
      return (
        item.config.aaaPort === config.aaaPort &&
        item.config.host === config.host
      );
    });

    return result.map((i) => {
      return {
        gid: i.config.gid,
      };
    });
  }

  /**
   * 获取带 gm 权限的终端
   * @param config
   * @returns
   */
  queryGmClientInGroup(
    config: Pick<DummyClientConfig, 'aaaPort' | 'host'>,
  ) {
    const result = [...this.clientMap.values()].find((item) => {
      return (
        item.config.aaaPort === config.aaaPort &&
        item.config.host === config.host &&
        item.instance.state.isRuning &&
        (item.instance.state.privilege === 300 ||
          item.instance.state.privilege === 1000)
      );
    });

    return result?.instance;
  }

  /**
   * 获取指定终端
   * @param key
   * @returns
   */
  queryClient(key: string | RegisterClientParamSchema) {
    let k = '';

    if (typeof key === 'string') {
      k = key;
    } else {
      k = this.genClientKey(key);
    }

    return this.clientMap.get(k);
  }
}
