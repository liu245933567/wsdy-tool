import type { DummyAppContext, DummyClientConfig } from './types';
import { DummyClient } from './client';

export type DummyClusterOptions = DummyAppContext;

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
   */
  addClient(config: DummyClientConfig) {
    const { id } = config;

    if (this.clientMap.has(config.id)) {
      throw new Error(`终端 ${config.id} 已存在`);
    }

    const ins = new DummyClient({
      clientConfig: config,
      clusterContext: this.dummyAppContext,
    });

    this.clientMap.set(id, {
      instance: ins,
      config,
    });

    ins.login();
  }

  /**
   * 移除终端
   * @param id
   */
  removeClient(id: string) {
    const tar = this.clientMap.get(id);
    if (!tar) {
      return;
    }

    this.dummyAppContext.logger?.info(`移除终端: ${id}`);
    tar.instance.destoryClient();
    this.clientMap.delete(id);
  }

  /**
   * 清理所有终端
   */
  clearAllClient() {
    this.clientMap.forEach((item) => {
      item.instance.destoryClient();
    });

    this.clientMap.clear();
  }

  /**
   * 查询同一服务器区组下的终端
   */
  queryClientGroup(serverId: string) {
    const result = [...this.clientMap.values()].filter((item) => {
      return item.config.serverId === serverId;
    });

    return result.map((i) => {
      const state = i.instance.state;

      return {
        ...i.config,
        ...state,
      };
    });
  }

  /**
   * 获取带 gm 权限的终端
   * @param config
   * @returns
   */
  queryGmClientInGroup(serverId: string) {
    const result = [...this.clientMap.values()].find((item) => {
      const state = item.instance.state;
      return (
        item.config.serverId === serverId &&
        state.status === 'GSING' &&
        (state.privilege === 300 || state.privilege === 1000)
      );
    });

    return result?.instance;
  }

  /**
   * 获取指定终端
   * @param key
   * @returns
   */
  queryClient(key: string) {
    return this.clientMap.get(key);
  }
}
