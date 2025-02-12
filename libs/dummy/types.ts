export interface MapNpc {
  icon: number;
  name: string | number;
  alias?: string;
  y: number;
  x: number;
  isYell?: boolean;
  funcLogo?: string;
  headTitle?: {
    classIcon: string;
    wordIcon: string;
  };
  defalut_talk?: string;
  isActiveNPC?: boolean;
  notInSmallMap?: boolean;
  inTestDist?: boolean;
  npcShowFunc?: string;
  serverShow?: boolean;
  beginShowTime?: number;
  shadow?: string;
  shadow_x?: number;
  shadow_y?: number;
  offsetPos?: {
    y: number;
    x: number;
  };
  armatureType?: number;
  bottom_image_Zorder?: number;
  magicIcon?: number;
  isFloat?: boolean;
  actionName?: string;
  // [key: string]: any;
}

export interface TaskData {
  task_type: string;
  task_prompt: string;
  task_state: string;
  lastAnswer?: string;
  refresh: number;
}

export interface MapDetail {
  map_name: string;
  teleport_y?: number;
  map_id: number;
  exit_range?: Record<string, number>;
  need_hide_doors?: Record<string, Record<number, { name: string }>>;
  fly_confirm_tips?: string;
  unswitch_line_dlg?: boolean;
  isLimitMove?: number;
  hideFollowObj?: boolean;
  not_show_follow_magic?: boolean;
  not_flipX_obstacle?: boolean;
  npc?: Record<number, MapNpc>;
  monster_level: number;
  teleport_x?: number;
  hide_fly_fog?: boolean;
  unmatch_team?: boolean;
  unswitch_line?: boolean;
  unfly_tip?: string;
  unfly?: boolean;
  sendMoveInterval?: number;
  notShowExitInSmallMap?: boolean;
  notDrawTeam?: boolean;
  map_obstacle_id?: number;
  mapType?: number;
  map_data_source?: number;
  flipX?: boolean;
  exit_level?: Record<string, unknown>;
  range?: {
    x1: number;
    x2: number;
    y1: number;
    y2: number;
  };
  croplands?: Record<number, { name: string; y: number; x: number }>;
  mapMagicAlwaysShow?: boolean;
  queryNpcFunc?: string;
  mask_opacity?: number;
  mapSubType?: number;
  // [key: string]: any;
}

export interface TmxInfoParsed {
  map: {
    $: {
      width: number;
      height: number;
      tilewidth: number;
      tileheight: number;
    };
    layer: {
      data: Record<
        number,
        {
          _: string;
          $: {
            compression: string;
          };
        }
      >;
      $: {
        name: string;
      };
    }[];
  };
}

export interface DummyLogger {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  trace: (...args: any[]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  info: (...args: any[]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error: (...args: any[]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  warn: (...args: any[]) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  child: (...args: any[]) => DummyLogger;
}

export interface DummyClusterOptions {
  /** 存放 tmx 文件的目录 */
  tmxDir: string;
  /** 是否开启调试模式 */
  debugOn?: boolean;
  logger?: DummyLogger;
  genCharName: ({ gender, account }: { gender: number; account: string }) => {
    new_name: string;
  };
  /** 生成世界喊话 */
  genWorldChat?: () => {
    time: number;
    content: string;
  };
}

export interface DummyClusterConfig {
  /** 账号前缀 */
  defaultAccountPrefix: string;
  /** 账号密码 */
  defaultPassword: string;
  /** 账号最大数量 */
  accountMax: number;
  /** 是否开启世界喊话 */
  worldChatOn?: boolean;
  /** 是否开启调试模式 */
  debugOn?: boolean;
  /** 新手邮件名称 */
  mailName: string;
  /** 新手邮件装备 */
  mailEquip: string;
  /** 邮件宠物 */
  mailPet: string;
  /** 参战宠物 */
  warPet: string;
  /** 骑宠 */
  ridePet: string;
  /** 飞行法宝名称 */
  equipFly: string;
  /** 所有账号购买会员类型，：1：月卡。2：季卡，3：年卡 */
  vipType: number;
  /** 组队喊话关键词 */
  worldTeam: string[];
}

export type DummyAppContext = DummyClusterConfig &
  Required<DummyClusterOptions>;

export interface DummyClientConfig {
  id: string;
  /** 服务器 */
  serverId: string;
  host: string;
  aaaPort: number;
  /** 账号 110001 开头 */
  account: string;
  password: string;
  gid?: string;
  /** 线路列表 */
  gsLines: string[];
  dist: string;
  /** 默认进入的角色名 */
  defaultRoleName?: string;
  /** 默认登录线路 */
  defaultGs?: string;
  /** 默认新建角色性别 */
  defaultGender?: 1 | 2;
  /** 默认新建角色门派 */
  defaultPolar?: 1 | 2 | 3 | 4 | 5;
}

export interface RandomWalkRoute {
  interval: number;
  initNode: {
    node: number;
    pos: { x: number; y: number };
  };
  nodes: Record<number, Record<number, [number, number]>>;
}

export interface KickoffData {
  roleName: string;
  gid: string;
  /** 110001 开头 */
  account: string;
}
