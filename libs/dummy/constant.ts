export const CONSTANT = {
  TRADING_STATE: {
    SHOW: 10, // 公示
    SALE: 20, // 寄售
    PAUSE: 30, // 暂停寄售，游戏内不管
    PAYMENT: 40, // 付款，游戏内不管
    CLOSED: 50, // 交易成功
    CANCEL: 60, //  取消寄售     此状态下可以重新寄售
    TIMEOUT: 70, // 过期         此状态下可以重新寄售
    FETCHED: 80, // 商品取回
    FROZEN: 90, // 客服冻结
    GOT: 100, // 购买商品后买家得到了
    FORCE_CLOSED: 110, // 强制下架
    ERROR: 120, // 错误状态
  },

  CONNECT_TYPE: {
    NORMAL: 1, // 游戏正常连接
    LINE_UP: 2, // 排队时充值、购买会员使用的连接
  },

  ACCOUNT_TYPE: {
    NORMAL: 'normal', // 正常登陆
    CHARGE: 'charge', // 充值登陆
    INSIDER: 'insider', // 购买会员登陆
  },

  PANE_HEIGHT: 24,
  PANE_WIDTH: 24,
  MAP_SCALE: 1,

  TASK_STATE: {
    S0: '0',
    S1: '1',
    S2: '2',
    S3: '3',
    S4: '4',
    S5: '5',
    S6: '6',
    S7: '7',
    S8: '8',
    S9: '9',
    S10: '10',
    S11: '11',
    S12: '12',
    S13: '13',
    S14: '14',
    S15: '15',
    S16: '16',
    S17: '17',
    S18: '18',
    S19: '19',
    S20: '20',
    S21: '21',
    S22: '22',
    S23: '23',
    S24: '24',
    S25: '25',
    S26: '26',
    S27: '27',
    S28: '28',
    S29: '29',
    S30: '30',
    S31: '31',
    S32: '32',
    S33: '33',
    S34: '34',
    S35: '35',
    S36: '36',
    S37: '37',
    S38: '38',
    S39: '39',
  },

  TASK_NAME: {
    ZX_FSRM: '主线—浮生若梦',
    ZX_BRSM: '主线—拜入师门',
    ZX_SYYL: '主线—山雨欲来',
    ZX_TJNC: '主线—天机难测',
    ZX_DXWX: '主线—道心我心',

    // TODO: 未知的任务
    ZX_JRJJ: '主线-未知',
    ZX_YDWZ: '主线-未知',
    ZX_RMSZ: '主线-未知',
    ZX_JHXY: '主线-未知',
    ZX_HYHS: '主线-未知',
    ZX_TDZJ: '主线-未知',
    ZX_SYZF: '主线-未知',
    ZX_WLCF: '主线-未知',
    ZX_TMCX: '主线-未知',

    // TODO: 未知的任务
    ZY_LJBP: '支线-未知',
    ZY_WMCB: '支线-未知',

    // TODO: 未知的任务
    YMD_YQYG: '妖魔道-未知',
    YMD_ZJSS: '妖魔道-未知',
    YMD_SLZD: '妖魔道-未知',
    YMD_LQEF: '妖魔道-未知',
    YMD_TXZX: '妖魔道-未知',
    YMD_YMDD: '妖魔道-未知',
    YMD_CMWD: '妖魔道-未知',

    // TODO: 未知的任务
    ZYZ_MHJS: '阵营战-未知',
    ZYZ_RBQD: '阵营战-未知',

    // TODO: 未知的任务
    XML_CXYY: '仙魔录-未知',
    XML_MJNJ: '仙魔录-未知',
    XML_CZZQ: '仙魔录-未知',
    XML_ZYFZ: '仙魔录-未知',
    XML_ZJNB: '仙魔录-未知',
    XML_HZXQ: '仙魔录-未知',
    XML_FYDJ: '仙魔录-未知',
    XML_CZXM: '仙魔录-未知',
    XML_HJMJ: '仙魔录-未知',
    XML_DHDX: '仙魔录-未知',

    // TODO: 未知的任务
    SMKY_Z_MZ: '师门考验-未知',
    SMKY_Z_MD: '师门考验-未知',

    // TODO: 未知的任务
    BJ_JXBSRW: '帮派任务-未知',
    BJ_MXBSRW: '帮派任务-未知',
    BJ_SXBSRW: '帮派任务-未知',
    BJ_HXBSRW: '帮派任务-未知',
    BJ_TXBSRW: '帮派任务-未知',

    // TODO: 未知的任务
    FMJ_TRSQ: '伏魔记-未知',
    FMJ_ZQFY: '伏魔记-未知',
    FMJ_WRQT: '伏魔记-未知',
    FMJ_FRHW: '伏魔记-未知',
    FMJ_JJXS: '伏魔记-未知',

    // TODO: 未知的任务
    DJ_DEJ: '地劫-未知',
    DJ_DYJ: '地劫-未知',
    DJ_DSIJ: '地劫-未知',
    DJ_DSJ: '地劫-未知',
    DJ_DWJ: '地劫-未知',
    DJ_DLJ: '地劫-未知',
    DJ_DQJ: '地劫-未知',
    DJ_DBJ: '地劫-未知',
    DJ_DJJ: '地劫-未知',
    DJ_DSHIJ: '地劫-未知',
    FS_YLR: '未知',
    FS_BRSM: '未知',
    FS_SYYL: '未知',
    FS_XDN: '未知',
    TP_JZJY: '未知',
    TP_JZJY_Z: '未知',
    TJ_DYJ: '未知',
    TJ_DEJ: '未知',
    TJ_DSJ: '未知',
    TJ_DSIJ: '未知',
    TJ_DSHIJ: '未知',
    TJ_DWJ: '未知',
    TJ_DLJ: '未知',
    TJ_DQJ: '未知',
    TJ_DBJ: '未知',
    TJ_DJJ: '未知',
    NTMSL: '未知',
    YYS_DHYY: '未知',
    YYS_TYBL: '未知',
    YYS_JNXZ: '未知',
    YYS_PXHS: '未知',
    KPB_BHSQ: '未知',
    KPB_WDLZ: '未知',
    KPB_HLBX: '未知',
    KPB_XFHY: '未知',
    KPB_ZYFM: '未知',
    CWFS: '未知',
    HXJ_LQSZ: '未知',
    HXJ_JXMJ: '未知',
    HXJ_DXYM: '未知',
    HXJ_JXZS: '未知',
    HXJ_JXZS_2: '未知',
    HXJ_LWKL: '未知',
    HXJ_FCSM: '未知',

    CHUBAO: '为民除暴',
    XIANGYAO: '降妖',
    LAOJUN_FANU: '老君发怒',

    SHIMEN: '师门任务',
    SHIMEN001: 'sm-001',
    SHIMEN002: 'sm-002',
    SHIMEN003: 'sm-003',
    SHIMEN004: 'sm-004',
    SHIMEN005: 'sm-005',
    SHIMEN006: 'sm-006',
    SHIMEN007: 'sm-007',
    SHIMEN008: 'sm-008',
    SHIMEN009: 'sm-009',
    SHIMEN010: 'sm-010',
    SHIMEN011: 'sm-011',
    SHIMEN012: 'sm-012',
    SHIMEN013: 'sm-013',
    SHIMEN014: 'sm-014',
    SHIMEN015: 'sm-015',

    BANGPAI_SY: '帮派任务-送药',
    BANGPAI_SJCL: '帮派任务-收集材料',
    BANGPAI_CSMS: '帮派任务-除蛇灭鼠',
    BANGPAI_TJWZ: '帮派任务-囤积物资',
    BANGPAI_SJYP: '帮派任务-收集药品',
  },

  GUIDE_ID: {
    AUTO_FIGHT: 18, // 自动战斗
    EQUIP_WEAPON: 19, // 穿戴武器
    APPLY_XLCHI: 20, // 使用血池灵池
    APPLY_XSJ: 22, // 使用驯兽诀
    LEARN_PHY_SKIL: 30, // 学习物理偏向技能
    SUMMON_GUARD: 25, // 守护召唤
  },

  OBJECT_TYPE: {
    CHAR: 0x0001,
    MONSTER: 0x0002,
    NPC: 0x0004,
    SPECIAL_NPC: 0x0040,
    GATHER: 0x0080,
  },

  FAMILY_BOSS: {
    1: '文殊天尊',
    2: '云中子',
    3: '龙吉公主',
    4: '太乙真人',
    5: '石矶娘娘',
  },
};

export const CONFIG = {
  // host : "10.2.51.96",
  // port : 2701,
  // dist : "n修行内测",
  host: '192.168.2.10',
  port: 9999,
  dist: '龙啸九天',
  gs: null as string | null,
  // gs   : "sy_int_gs2",        // 不配置,则执行服务端策略

  isGMAccount: 0, // 测试账号是否具有GM权限

  logPath: './log',
  enableTrace: 0,
  enableAutoTask: 1,
  delayAutoTask: 1500,
  debugOn: 1,
  loginType: 0, // 0表示客户端登录，1表示web登录
  debugWsConnect: 0, // 测试 ws 连接速度

  tempMap: 4000, // 中转地图

  gsLines: ['patch_gs1', 'patch_gs2'],

  // account格式： g0001 - g0100
  users_prefix: 'test', // 前缀
  users_index_num: 4, // 数字需要多少位
  users_start: 1, // 帐号的开始
  users_end: 100, // 帐号的结束
  users_pass: '1234', // 帐号的密码

  combatInterval: 2000, // 战斗回合间隔
  randomWalk: 5000, // 移动随机值

  equip_fly: '御天梭', //设置使用飞行法宝名称

  // 摆摊相关
  inventoryPosBegin: 41, // 背包起始位置
  stallPriceBase: {
    血心石: 3600000,
    火眼金睛: 3240000,
    凝香幻彩: 33333,
    天书: 4770000,
    超级归元露: 3240000,
    超级黑水晶: 4920000,
    神龙盔: 70000,
  } as Record<string, number>,

  stallSearch: [
    { key: '宠物_普通', extra: 'name:%s;', type: 2 },
    { key: '高级首饰_玉佩_80', extra: '', type: 2 },
    { key: '装备_男帽_50', extra: 'prop:str:%d-%d;', type: 2 },
    { key: '超级黑水晶_武器_50', extra: 'double_hit_rate:%d-%d', type: 2 },
    { key: '天技秘笈_天技秘笈残片', extra: '', type: 2 },
    { key: '宠物道具_超级归元露', extra: '', type: 1 },
    { key: '天书_天书', extra: '', type: 1 },
    { key: '装备道具_超级黑水晶', extra: '', type: 1 },
    { key: '妖石_凝香幻彩_5', extra: '', type: 1 },
    { key: '其他道具_火眼金睛', extra: '', type: 1 },
    { key: '未鉴定装备_男帽_50', extra: '', type: 1 },
    { key: '低级首饰_玉佩_50', extra: '', type: 1 },
  ],

  goldStallSearch: [
    { key: '宠物_变异', extra: 'name:%s;', type: 2 },
    { key: '高级首饰_玉佩_80', extra: '', type: 2 },
    { key: '装备_男帽_50', extra: 'prop:str:%d-%d;', type: 2 },
  ],

  stallSearchPet: [
    '海龟',
    '僵尸',
    '松鼠',
    '兔子',
    '青蛙',
    '猴子',
    '野狗',
    '蛇',
    '狐狸',
    '鹰',
  ],

  goldStallSearchPet: [
    '伶俐鼠',
    '笨笨牛',
    '威威虎',
    '跳跳兔',
    '酷酷龙',
    '花花蛇',
    '溜溜马',
    '咩咩羊',
    '帅帅猴',
    '蛋蛋鸡',
    '乖乖狗',
    '招财猪',
  ],

  stallReqList: [
    '宠物道具_超级归元露',
    '天书_天书',
    '装备道具_超级黑水晶',
    '妖石_凝香幻彩_5',
    '其他道具_火眼金睛',
    '未鉴定装备_男帽_50',
    '低级首饰_玉佩_50',
  ],

  goldStallReqList: ['宠物_变异', '高级首饰_玉佩_80', '装备_男帽_50'],

  walkAndFlyRoutes: {
    circleNum: 2, // -1 无限循环 0 不循环 >0 循环次数
    routes: [
      // delayTime 对应操作执行时间
      { cmd: 'cmd_teleport', delayTime: 2, map_id: 5000, x: 95, y: 64 },
      { cmd: 'cmd_teleport', delayTime: 5, map_id: 1000, x: 86, y: 85 },
      {
        cmd: 'cmd_multi_move_to',
        delayTime: 10,
        map_id: 1000,
        destPos: [22, 108],
      },
    ],
  },

  /** 行走到初始点路线 */
  birthRoutes: {
    mapId: 1000,
    destPos: [23, 107],
  },

  /** 行走到李总兵路线 */
  lizongbingRoutes: {
    mapId: 5000,
    destPos: [165, 60],
  },

  walkPath: {
    '1000': [
      [{ x: 67 }, { y: 72 }],
      [{ x: 94 }, { y: 90 }, { x: 67 }, { y: 72 }],
    ],
  } as Record<number, ({ x: number } | { y: number })[][]>,

  // 地图随机行走
  randomWalkRoutes: {
    5000: {
      interval: 2, // 行走时间间隔最大值（秒）
      initNode: {
        // 初始过图点
        node: 1,
        pos: { x: 95, y: 64 },
      },
      nodes: {
        1: {
          // 初始位置
          2: [109, 75], // 目的地 2 坐标
          3: [83, 46],
          4: [61, 77],
          5: [100, 55],
        },
        2: {
          // 活动大使
          1: [95, 64],
          8: [135, 81],
          9: [89, 94],
          10: [155, 93],
          11: [138, 111],
        },
        3: {
          // 董老头
          1: [94, 63],
          6: [67, 35],
          7: [76, 26],
        },
        4: {
          // 厉北七
          1: [95, 64],
          2: [109, 75],
        },
        5: {
          // 集市管理员
          2: [109, 75],
        },
        6: {
          // 乞丐
          3: [83, 46],
          4: [61, 77],
        },
        7: {
          // 杂货店老板
          3: [83, 46],
        },
        8: {
          // 帮派使者
          2: [109, 75],
          15: [165, 60],
        },
        9: {
          // 钱大富
          2: [109, 75],
        },
        10: {
          // 攻城战管理员
          2: [109, 75],
          5: [100, 55],
          8: [135, 81],
          11: [138, 111],
          12: [191, 105],
          13: [199, 119],
          14: [146, 74],
        },
        11: {
          // 神算子
          2: [109, 75],
          10: [155, 93],
        },
        12: {
          // 守护天神
          10: [155, 93],
        },
        13: {
          // 守城士兵
          10: [155, 93],
        },
        14: {
          // 段铁心
          10: [155, 93],
        },
        15: {
          // 李总兵
          10: [155, 93],
        },
      },
    },
  } as Record<number, RandomWalkRoute>,
};

interface RandomWalkRoute {
  interval: number;
  initNode: {
    node: number;
    pos: { x: number; y: number };
  };
  nodes: Record<number, Record<number, [number, number]>>;
}

export const VERSION = {
  ver: '2.073r.0624',
  ver_code: 'CDC5164CC965A1C9A93EAD3436619D5B',
} as const;
