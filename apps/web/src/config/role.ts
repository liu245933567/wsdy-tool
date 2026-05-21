/**
 * 飞升类型
 */
export const RISE_TYPE = {
  1: '元婴',
  2: '血婴',
  3: '仙',
  4: '魔',
};

/**
 * 门派
 */
export const CLAZZ = {
  1: '五龙山云霄洞',
  2: '终南山玉柱洞',
  3: '凤凰山斗阙宫',
  4: '乾元山金光洞',
  5: '骷髅山白骨洞',
};

export const CLAZZ_S = {
  1: '金',
  2: '木',
  3: '水',
  4: '火',
  5: '土',
};

/**
 * 性别
 */
export const GENDER = {
  1: '男',
  2: '女',
};

export const AVATAR_ENUM: Record<string, string> = {
  '1_1': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/6001.jpg',
  '1_2': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/7001.jpg',
  '2_1': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/7002.jpg',
  '2_2': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/6002.jpg',
  '3_1': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/7003.jpg',
  '3_2': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/6003.jpg',
  '4_1': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/6004.jpg',
  '4_2': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/7004.jpg',
  '5_1': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/6005.jpg',
  '5_2': 'http://img.gyyxcdn.cn/qibao/Images/itemImages/7005.jpg',
};

/**
 * 聊天频道
 */
export const CHAT_CHANNEL: Record<
  number,
  {
    name: string;
    color: string;
  }
> = {
  1: {
    name: '当前',
    color: 'red',
  },
  2: {
    name: '世界',
    color: 'yellow',
  },
  4: {
    name: '队伍',
    color: 'blue',
  },
  5: {
    name: '帮派',
    color: 'purple',
  },
  9: {
    name: '好友',
    color: 'pink',
  },
  22: {
    name: '群组',
    color: 'orange',
  },
  38: {
    name: '临时',
    color: 'green',
  },
};

/** 悟性 */
export const COMPREHENSION = {
  1: '呆萌',
  2: '平凡',
  3: '机灵',
  4: '聪颖',
  5: '神童',
} as const;

/** 性格 */
export const PERSONALITY = {
  1: '活泼',
  2: '乖巧',
  3: '安静',
} as const;

export const MISSION_JUMP: Record<string, string | Record<string, string>> = {
  /* 主线 */
  '主线—浮生若梦': '21',
  '主线—拜入师门': {
    '13': '学习守护召唤',
    '18': '开启师门任务',
    '32': '领取宠物(终)',
  },
  '主线—山雨欲来': '32',
  '主线—天机难测': '28',
  '主线—道心我心': '27',
  '主线—渐入佳境': '34',
  '主线—欲渡无舟': '33',
  '主线—如梦似真': '34',
  '主线—镜花水月': '30',
  '主线—画外河山': '33',
  '主线—天地之间': '30',
  '主线—谁与争锋': '29',
  '主线—万里乘风': '35',
  '主线—天魔初现': '18',
  /* 妖魔道 */
  '妖魔道—勇擒鱼怪': '3',
  '妖魔道—真假神兽': '7',
  '妖魔道—试练之道': '12',
  '妖魔道—力擒恶匪': '25',
  '妖魔道—探寻真相': '8',
  '妖魔道—妖魔当道': '6',
  '妖魔道—除魔卫道': '9',
  /* 仙魔录 */
  '仙魔录—初现疑云': '14',
  '仙魔录—谜局难解': '7',
  '仙魔录—初知真情': '10',
  '仙魔录—猪精伏诛': '7',
  '仙魔录—真假难辨': '14',
  '仙魔录—获知详情': '13',
  '仙魔录—封印得解': '11',
  '仙魔录—重镇心魔': '8',
  '仙魔录—混迹魔军': '9',
  '仙魔录—大祸得福': '6',
  '仙魔录—大祸得消': '6',
  /* 地府 */
  '【地府】探寻地府': '26',
  '【地府】深入地府': {
    '21': '开启神魂系统',
    '26': '开启魂器(终)',
  },
  '【指引】引魂入殿': '2',
  '【指引】地宫': '1',
  /* 天界 */
  '【天界】初入天界': '18',
  '【天界】天界扬名': {
    '10': '开启洛书系统',
    '37': '向太白金星话别(终)',
  },
  /* 山门考验 */
  山门考验之明智: '8',
  山门考验之沐德: '8',
  /* 100拜师 */
  金系拜师任务: '20',
  木系拜师任务: '22',
  水系拜师任务: '20',
  火系拜师任务: '20',
  土系拜师任务: '19',
  /* 飞升 */
  '飞升—引路人': '12',
  '飞升—仙道难': '9',
  宠物飞升: '3',
  /* 地劫 */
  地劫第一劫: '7',
  地劫第二劫: '11',
  地劫第三劫: '14',
  地劫第四劫: '21',
  地劫第五劫: '9',
  地劫第六劫: '10',
  地劫第七劫: '11',
  地劫第八劫: '14',
  地劫第九劫: '12',
  地劫第十劫: '22',
  /* 突破 */
  '突破—剑冢机缘': '9',
  /* 天劫 */
  天劫第一劫: '15',
  天劫第二劫: '13',
  天劫第三劫: '15',
  天劫第四劫: '15',
  天劫第五劫: '13',
  天劫第六劫: '17',
  天劫第七劫: '18',
  天劫第八劫: '21',
  天劫第九劫: '19',
  天劫第十劫: '26',
  /* 南天门试炼 */
  南天门试炼: '10',
  /* 伏魔记 */
  '伏魔记—突然事起': '8',
  '伏魔记—再起风云': '6',
  '伏魔记—误入圈套': '9',
  '伏魔记—幡然悔悟': '11',
  '伏魔记—解救仙山': '15',
  /* 幻仙劫 */
  '幻仙劫—离奇失踪': '6',
  '幻仙劫—惊现魔教': '4',
  '幻仙劫—洞悉阴谋': '4',
  '幻仙劫—浮出水面': '8',
  '幻仙劫—力挽狂澜': '6',
  /* 阴阳煞 */
  '阴阳煞—东海疑云': '8',
  '阴阳煞—天墉波澜': '8',
  '阴阳煞—姜女相助': '8',
  '阴阳煞—平息祸事': '8',
  /* 鲲鹏变 */
  '鲲鹏变—北海事起': '6',
  '鲲鹏变—五大灵阵': '6',
  '鲲鹏变—祸乱不息': '6',
  '鲲鹏变—寻访后羿': '9',
  '鲲鹏变—斩妖封魔': '6',
  /* 指引 */
  '【指引】了解安全锁': '1',
  '【阵营战】魔魂降世': '28',
  '【阵营战】入榜求道': '24',
};

export const DAILY_MISSION_TITLE_ID: Record<string, string> = {
  // "xuansrw_combat": 0,
  zhuren_weile: '助人为乐',
  challenge_guardian: '挑战守护',
  xiulian: '修炼',
  feixdx2: '飞仙渡劫2',
  // "hanba-ruqin": "寒霸入琴",
  feixdx: '飞仙渡劫',
  // "fetch_chubao": "获取藏宝图",
  // "challenge_master": 0,
  // "sxxf_zs_times": 0,
  xiangyao: '降妖',
  // "xuansrw": "选任任务",
  fumo2: '伏魔任务2',
  fumo: '伏魔任务',
  // "reward_times": 0,
  yasong_biaoyin: '押送镖银',
  // "tongggk": "通光阁",
  // "douchong": "",
  // "sxxf_fx_times": 0,
  // "wxll": 0,
  party_quanquanle: '圈圈乐',
  tiangangxing: '天罡星',
  xiangyao2: '降妖2',
  'shidao-dahui': '世道大会',
  chubao: '除暴',
  jingjichang: '竞技场',
  'bangpai-shouwei': '帮派守卫',
  // "sxxf_cs_times": 0,
  qixinxieli: '齐心协力',
  qisha: '七煞',
  dishaxing: '地煞星',
};
