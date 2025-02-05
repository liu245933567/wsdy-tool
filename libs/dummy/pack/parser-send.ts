import type { DataStream } from './data-stream';
import { HEAD } from './head';

export const sendParser = {
  [HEAD.CMD_CHAT_EX](
    ds: DataStream,
    data: {
      channel: number;
      comp: number;
      org_len: number;
      msg: string;
      duration: number;
      url: string;
    },
  ) {
    ds.putShort(data.channel);
    ds.putShort(data.comp);
    ds.putShort(data.org_len);
    ds.putString2(data.msg);
    ds.putShort(0);
    ds.putLong(data.duration);
    ds.putString2(data.url);
    ds.putString('');
  },

  [HEAD.CMD_ECHO](
    ds: DataStream,
    data: {
      current_time: number;
      peer_time: number;
    },
  ) {
    ds.putLong(data.current_time);
    ds.putLong(data.peer_time);
  },

  [HEAD.MSG_REPLY_ECHO](
    ds: DataStream,
    data: {
      reply_time: number;
    },
  ) {
    ds.putLong(data.reply_time);
  },

  [HEAD.CMD_L_GET_ANTIBOT_QUESTION](
    ds: DataStream,
    data: {
      account: string;
    },
  ) {
    ds.putString(data.account);
  },

  [HEAD.CMD_L_CHECK_USER_DATA](
    ds: DataStream,
    data: {
      data: string;
    },
  ) {
    ds.putString4(data.data);
  },

  [HEAD.CMD_L_ACCOUNT](
    ds,
    data: {
      type?: string | null;
      account: string;
      pwd: string;
      mac: string;
      data: string;
      lock: string;
      dist: string;
      auth3rd: number;
      ver: string;
    },
  ) {
    ds.putString(!data.type ? 'normal' : data.type);
    ds.putString(data.account);
    ds.putString(data.pwd);
    ds.putString(data.mac);
    ds.putString(data.data);
    ds.putString(data.lock);
    ds.putString(data.dist);
    ds.putChar(data.auth3rd);
    ds.putString('channel');
    ds.putString('os_ver');
    ds.putString('term_info');
    ds.putString('imei');
    ds.putString(data.ver);
    ds.putChar(0);
  },

  [HEAD.CMD_L_GET_SERVER_LIST](
    ds: DataStream,
    data: {
      account: string;
      auth_key: number;
      dist: string;
    },
  ) {
    ds.putString(data.account);
    ds.putLong(data.auth_key);
    ds.putString(data.dist);
  },

  [HEAD.CMD_L_CLIENT_CONNECT_AGENT](
    ds,
    data: {
      account: string;
      auth_key: number;
      server: string;
    },
  ) {
    ds.putString(data.account);
    ds.putLong(data.auth_key);
    ds.putString(data.server);
  },

  [HEAD.CMD_LOGIN](
    ds,
    data: {
      user: string;
      auth_key: number | null;
      seed: number;
      emulator: number;
      sight_scope: number;
      version: string;
      clientid: string;
      signature: string;
      clientname: string;
      netStatus?: number;
      adult?: number;
    },
  ) {
    ds.putString(data.user);
    ds.putLong(data.auth_key ?? 0);
    ds.putLong(data.seed);
    ds.putChar(data.emulator);
    ds.putChar(data.sight_scope);
    ds.putString(data.version);
    ds.putString(data.clientid);
    ds.putShort(0); // 网络状态
    ds.putChar(1); // 实名认证，参数1表示已实名，已成年，ADULT_TRUE
    ds.putString(data.signature);
    ds.putString(data.clientname);
    ds.putChar(0); // 红手指
  },

  [HEAD.CMD_LOAD_EXISTED_CHAR](
    ds: DataStream,
    data: {
      char_name: string;
    },
  ) {
    ds.putString(data.char_name);
  },

  [HEAD.CMD_CREATE_NEW_CHAR](
    ds: DataStream,
    data: {
      char_name: string;
      gender: number;
      polar: number;
    },
  ) {
    ds.putString(data.char_name);
    ds.putShort(data.gender);
    ds.putShort(data.polar);
  },

  [HEAD.CMD_LOGOUT](_ds, _data) {
    void 0;
  },

  [HEAD.CMD_SWITCH_SERVER](
    ds: DataStream,
    data: {
      serverName: string;
    },
  ) {
    ds.putString(data.serverName);
  },

  [HEAD.CMD_TELEPORT](
    ds: DataStream,
    data: {
      map_id: number;
      x: number;
      y: number;
    },
  ) {
    ds.putLong(data.map_id);
    ds.putLong(data.x);
    ds.putLong(data.y);
    ds.putChar(0);
  },

  [HEAD.CMD_MULTI_MOVE_TO](
    ds,
    data: {
      id: number;
      map_id: number;
      map_index: number;
      count: number;
      [k: string]: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putLong(data.map_id);
    ds.putLong(data.map_index);
    const num = data.count;
    ds.putShort(num);
    for (let i = 0; i < num; ++i) {
      ds.putShort(data['x' + i]);
      ds.putShort(data['y' + i]);
    }

    if (data.dir == 8) {
      data.dir = 7;
    }

    ds.putShort(data.dir);
    ds.putLong(data.send_time);
  },

  [HEAD.CMD_GENERAL_NOTIFY](
    ds: DataStream,
    data: {
      type: number;
      para1: string;
      para2: string;
    },
  ) {
    ds.putShort(data.type);
    ds.putString(data.para1);
    ds.putString(data.para2);
  },

  // p[no.CMD_RANDOM_NAME] = function(ds, data) {
  //     ds.putChar(data.gender);
  // }

  [HEAD.CMD_C_END_ANIMATE](
    ds: DataStream,
    data: {
      ans: number;
    },
  ) {
    ds.putLong(data.ans);
  },

  [HEAD.CMD_SET_SETTING](
    ds: DataStream,
    data: {
      key: string;
      value: number;
    },
  ) {
    ds.putString(data.key);
    ds.putShort(data.value);
  },

  [HEAD.CMD_L_REQUEST_LINE_INFO](
    ds,
    data: {
      account: string;
    },
  ) {
    ds.putString(data.account);
  },

  [HEAD.CMD_SET_STALL_GOODS](
    ds: DataStream,
    data: {
      inventoryPos: number;
      price: number;
      pos: number;
      type: number;
      amount: number;
    },
  ) {
    ds.putLong(data.inventoryPos);
    ds.putLong(data.price);
    ds.putShort(data.pos);
    ds.putShort(data.type);
    ds.putShort(data.amount);
  },

  [HEAD.CMD_MARKET_SEARCH_ITEM](
    ds: DataStream,
    data: {
      key: string;
      extra: string;
      type: number;
    },
  ) {
    ds.putString(data.key);
    ds.putString(data.extra);
    ds.putChar(data.type);
  },

  [HEAD.CMD_BUY_FROM_STALL](
    ds: DataStream,
    data: {
      id: string;
      path_str: string;
      page_str: string;
      price: number;
      type: number;
      amount: number;
    },
  ) {
    ds.putString(data.id);
    ds.putString(data.path_str);
    ds.putString(data.page_str);
    ds.putLong(data.price);
    ds.putChar(data.type);
    ds.putShort(data.amount);
  },

  [HEAD.CMD_SYS_AUCTION_GOODS_LIST](_ds, _data) {
    void 0;
  },

  [HEAD.CMD_SYS_AUCTION_BID_GOODS](
    ds: DataStream,
    data: {
      goods_gid: string;
      bid_price: number;
      price: number;
    },
  ) {
    ds.putString(data.goods_gid);
    ds.putLong(data.bid_price);
    ds.putLong(data.price);
  },

  [HEAD.CMD_GOLD_STALL_OPEN_MY](_ds, _data) {
    void 0;
  },

  [HEAD.CMD_GOLD_STALL_OPEN](
    ds: DataStream,
    data: {
      path: string;
      page_str: string;
    },
  ) {
    ds.putString(data.path);
    ds.putString(data.page_str);
  },

  [HEAD.CMD_GOLD_STALL_PUT_GOODS](
    ds: DataStream,
    data: {
      inventoryPos: number;
      price: number;
      pos: number;
      type: number;
    },
  ) {
    ds.putLong(data.inventoryPos);
    ds.putLong(data.price);
    ds.putShort(data.pos);
    ds.putShort(data.type);
  },

  [HEAD.CMD_GOLD_STALL_REMOVE_GOODS](
    ds: DataStream,
    data: {
      goods_gid: string;
    },
  ) {
    ds.putString(data.goods_gid);
  },

  [HEAD.CMD_GOLD_STALL_SEARCH_GOODS](
    ds: DataStream,
    data: {
      key: string;
      extra: string;
      type: number;
    },
  ) {
    ds.putString(data.key);
    ds.putString(data.extra);
    ds.putChar(data.type);
  },

  [HEAD.CMD_GOLD_STALL_BUY_GOODS](
    ds: DataStream,
    data: {
      id: string;
      path_str: string;
      page_str: string;
      price: number;
      type: number;
    },
  ) {
    ds.putString(data.id);
    ds.putString(data.path_str);
    ds.putString(data.page_str);
    ds.putLong(data.price);
    ds.putChar(data.type);
  },

  [HEAD.CMD_GOLD_STALL_TAKE_CASH](_ds, _data) {
    void 0;
  },

  [HEAD.CMD_TRADING_SELL_ROLE](
    ds: DataStream,
    data: {
      price: number;
      appointee: string;
    },
  ) {
    ds.putLong(data.price);
    ds.putString(data.appointee);
  },

  [HEAD.CMD_TRADING_CANCEL_ROLE](
    ds: DataStream,
    data: {
      gid: string;
    },
  ) {
    ds.putString(data.gid);
  },

  [HEAD.CMD_CONFIRM_RESULT](
    ds: DataStream,
    data: {
      result: string;
    },
  ) {
    ds.putString(data.result);
  },

  [HEAD.CMD_OPER_SCENARIOD](
    ds: DataStream,
    data: {
      id: number;
      type: number;
      para: string;
    },
  ) {
    ds.putLong(data.id);
    ds.putShort(data.type);
    ds.putString(data.para);
  },

  [HEAD.CMD_QUIT_TEAM](_ds, _data) {
    void 0;
  },

  [HEAD.CMD_REQUEST_JOIN](
    ds: DataStream,
    data: {
      peer_name: string;
      id: number;
      ask_type: string;
    },
  ) {
    ds.putString(data.peer_name);
    ds.putLong(data.id);
    ds.putString(data.ask_type);
  },

  [HEAD.CMD_START_MATCH_TEAM_LEADER](
    ds: DataStream,
    data: {
      type: number;
      minLevel: number;
      maxLevel: number;
    },
  ) {
    ds.putChar(data.type);
    ds.putShort(data.minLevel);
    ds.putShort(data.maxLevel);
  },

  [HEAD.CMD_SEVENDAY_GIFT_FETCH](
    ds: DataStream,
    data: {
      type: number;
    },
  ) {
    ds.putChar(data.type);
  },

  [HEAD.CMD_L_START_RECHARGE](
    ds: DataStream,
    data: {
      account: string;
      chargeType: number;
    },
  ) {
    ds.putString(data.account); // 账号
    ds.putShort(data.chargeType); // 充值类型
  },

  [HEAD.CMD_L_CHARGE_LIST](
    ds: DataStream,
    data: {
      account: string;
    },
  ) {
    ds.putString(data.account); // 账号
  },

  [HEAD.CMD_L_START_BUY_INSIDER](
    ds: DataStream,
    data: {
      account: string;
      type: number;
    },
  ) {
    ds.putString(data.account); // 账号
    ds.putChar(data.type); // 会员类型
  },

  [HEAD.CMD_OPEN_MENU](
    ds: DataStream,
    data: {
      id: number;
      type: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putChar(data.type);
  },

  [HEAD.CMD_CLOSE_MENU](
    ds: DataStream,
    data: {
      id: number;
    },
  ) {
    ds.putLong(data.id);
  },

  [HEAD.CMD_SELECT_MENU_ITEM](
    ds: DataStream,
    data: {
      id: number;
      menu_item: string;
      para: string;
    },
  ) {
    ds.putLong(data.id);
    ds.putString(data.menu_item);
    ds.putString(data.para);
  },

  [HEAD.CMD_EQUIP](
    ds: DataStream,
    data: {
      pos: number;
      equip_part: number;
    },
  ) {
    ds.putChar(data.pos);
    ds.putChar(data.equip_part);
  },

  [HEAD.CMD_APPLY](
    ds: DataStream,
    data: {
      pos: number;
      amount: number;
    },
  ) {
    ds.putChar(data.pos);
    ds.putShort(data.amount);
  },

  [HEAD.CMD_LEARN_SKILL](
    ds: DataStream,
    data: {
      id: number;
      skill_no: number;
      up_level: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putShort(data.skill_no);
    ds.putShort(data.up_level);
  },

  [HEAD.CMD_GOODS_BUY](
    ds: DataStream,
    data: {
      shipper: number;
      pos: number;
      amount: number;
      to_pos: number;
    },
  ) {
    ds.putLong(data.shipper);
    ds.putShort(data.pos);
    ds.putShort(data.amount);
    ds.putShort(data.to_pos);
  },

  [HEAD.CMD_EXCHANGE_GOODS](
    ds: DataStream,
    data: {
      type: number;
      name: string;
      amount: number;
    },
  ) {
    ds.putChar(data.type);
    ds.putString(data.name);
    ds.putShort(data.amount);
  },

  [HEAD.CMD_SHIMEN_TASK_DONATE](
    ds: DataStream,
    data: {
      money: number;
    },
  ) {
    ds.putLong(data.money);
  },

  [HEAD.CMD_GATHER_UP](
    ds: DataStream,
    data: {
      id: number;
      para: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putChar(data.para);
  },

  [HEAD.CMD_SELECT_CURRENT_PET](
    ds: DataStream,
    data: {
      id: number;
      pet_status: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putShort(data.pet_status);
  },

  [HEAD.CMD_AUTO_FIGHT_SET_DATA](
    ds: DataStream,
    data: {
      id: number;
    },
  ) {
    ds.putLong(data.id); // 对象id
    ds.putChar(2); // 没蓝情况下，普攻还是补蓝
    ds.putChar(0); // 当前使用的自动战斗索引，1 表示使用组合自动战斗，0 表示使用普通自动战斗
    ds.putChar(3); // 普通自动战斗动作
    ds.putLong(501); // 力破千钧
    ds.putShort(0); // 组合自动战斗条数
  },

  [HEAD.CMD_CONSOLE_PASS_TASK_STATE](
    ds: DataStream,
    data: {
      name: string;
      state: string;
      auth_key: string;
      ver: string;
    },
  ) {
    ds.putString(data.name);
    ds.putString(data.state);
    ds.putString(data.auth_key);
    ds.putString(data.ver);
  },

  [HEAD.CMD_OTHER_MOVE_TO](
    ds,
    data: {
      id: number;
      map_id: number;
      map_index: number;
      count: number;
      [key: string]: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putLong(data.map_id);

    const num = data.count;
    ds.putShort(data['x' + (num - 1)]);
    ds.putShort(data['y' + (num - 1)]);
    ds.putShort(data.dir);
  },

  [HEAD.CMD_QUERY_PARTYS](
    ds,
    data: {
      type: string;
      para: string;
    },
  ) {
    ds.putString(data.type);
    ds.putString(data.para);
  },

  [HEAD.CMD_CREATE_PARTY](
    ds,
    data: {
      name: string;
      announce: string;
    },
  ) {
    ds.putString(data.name);
    ds.putString(data.announce);
  },

  [HEAD.CMD_OPEN_ONLINE_MALL](
    ds,
    data: {
      name: string;
      para: string;
    },
  ) {
    ds.putString(data.name);
    ds.putString(data.para);
  },

  [HEAD.CMD_BUY_FROM_ONLINE_MALL](
    ds,
    data: {
      id: string;
      num: number;
    },
  ) {
    ds.putString(data.id);
    ds.putShort(data.num);
    ds.putString('');
    ds.putString('gold_coin');
  },

  // p[no.CMD_REQUEST_SERVER_STATUS] = function(ds, data) {
  // }

  [HEAD.CMD_REFRESH_TASK_LOG](
    ds: DataStream,
    data: {
      name: string;
    },
  ) {
    ds.putString(data.name);
  },

  [HEAD.CMD_ANSWER_SECURITY_CODE](
    ds: DataStream,
    data: {
      answer: number;
    },
  ) {
    ds.putLong(data.answer);
  },
} satisfies SendParserType;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SendParserType<T = any> = Record<
  number,
  (ds: DataStream, data: T) => void
>;

export type SendParser = typeof sendParser;

// 定义一个类型来提取处理函数的第一个参数类型
type ExtractDataType<T> = T extends (ds: DataStream, data: infer D) => void
  ? D
  : never;

// 创建一个映射类型，将每个消息处理函数映射到其数据类型
export type SendEvent = {
  [K in keyof SendParser]: ExtractDataType<SendParser[K]>[];
};

export type SendData<K extends keyof SendParser> = ExtractDataType<
  SendParser[K]
>;
