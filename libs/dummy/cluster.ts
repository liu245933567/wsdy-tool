import { pick } from 'lodash-es';

import type {
  DummyAppContext,
  DummyClientConfig,
  DummyClusterConfig,
  DummyClusterOptions,
} from './types';
import { DummyClient } from './client';

const defaultClusterConfig: DummyClusterConfig = {
  defaultAccountPrefix: 'fusu',
  defaultPassword: 'pw123456',
  accountMax: 200,
  mailName: '新手礼包',
  mailEquip: '新手装备',
  mailPet: '新手宠物',
  warPet: '武极',
  ridePet: '无极熊',
  equipFly: '御天梭',
  vipType: 3,
  worldTeam: [
    '刷道',
    '副本',
    '天地',
    '上古',
    '万年',
    '1030',
    '1010',
    '修行',
    '除暴',
    '伏魔',
    '天星',
    '试道来',
  ],
};

const createLogger = () => {
  return {
    trace: console.trace,
    info: console.info,
    error: console.error,
    warn: console.warn,
  };
};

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
    const defaultLogger = {
      ...createLogger(),
      child: createLogger(),
    };

    const defaultOptions = {
      logger: defaultLogger,
      debugOn: false,
      genWorldChat: () => ({
        time: Date.now(),
        content: '山有扶苏',
      }),
    };

    const resultOptions = {
      ...defaultOptions,
      ...options,
    } as Required<DummyClusterOptions>;

    this.dummyAppContext = {
      ...defaultClusterConfig,
      ...resultOptions,
    };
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
   * 判断是否存在指定终端
   * @param key
   * @returns
   */
  hasClient(key: string) {
    return this.clientMap.has(key);
  }

  /**
   * 获取指定终端
   * @param key
   * @returns
   */
  queryClient(key: string) {
    return this.clientMap.get(key);
  }

  get dummyConfig(): DummyClusterConfig {
    return pick(this.dummyAppContext, [
      'debugOn',
      'mailName',
      'mailEquip',
      'mailPet',
      'warPet',
      'ridePet',
      'equipFly',
      'vipType',
      'worldTeam',
      'defaultAccountPrefix',
      'defaultPassword',
      'accountMax',
    ]);
  }

  setDummyConfig(config: DummyClusterConfig) {
    for (const key in config) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      this.dummyAppContext[key] = config[key];
    }
  }
}
