import type { DataStream } from './data-stream';
import { no } from './head';

export const sendParser = {
  [no.CMD_CHAT_EX](
    ds,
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

  [no.CMD_ECHO](
    ds,
    data: {
      current_time: number;
      peer_time: number;
    },
  ) {
    ds.putLong(data.current_time);
    ds.putLong(data.peer_time);
  },

  [no.MSG_REPLY_ECHO](
    ds,
    data: {
      reply_time: number;
    },
  ) {
    ds.putLong(data.reply_time);
  },

  [no.CMD_L_GET_ANTIBOT_QUESTION](
    ds,
    data: {
      account: string;
    },
  ) {
    ds.putString(data.account);
  },

  [no.CMD_L_CHECK_USER_DATA](
    ds,
    data: {
      data: string;
    },
  ) {
    ds.putString4(data.data);
  },

  [no.CMD_L_ACCOUNT](
    ds,
    data: {
      type: string;
      account: string;
      pwd: string;
      data: string;
      lock: string;
      dist: string;
    },
  ) {
    ds.putString(data.type ?? 'normal');
    ds.putString(data.account);
    ds.putString(data.pwd);
    ds.putString(
      ':82B19DDD536D010D06E863D629FD3C480BE004C53ABFC77957904BE4751595ADE0AC55288CD489915B558C7B97F2BD380E57BA7EC70F30BF3F5B2951910F5CB78663592B3ABCCA18:',
    );
    ds.putString(':44285693B3C64376D8D3D76F08B80CAA:');
    ds.putString(data.data);
    ds.putString(data.lock);
    ds.putString(data.dist);
    ds.putChar(1);
    ds.putString('110001');
    ds.putString(':4C0BFF83DD2D74FF:');
    ds.putString(':2BC51492002B2D05CC4B9C81C5A8760C:');
    ds.putString(':610ED49DCA44A8294B297A5C0919A980:');
    ds.putString('2.072r.0617');
    ds.putChar(2);
    ds.putChar(0);
    ds.putString('110001');
    ds.putString2('');
  },

  [no.CMD_L_GET_SERVER_LIST](
    ds,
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

  [no.CMD_L_CLIENT_CONNECT_AGENT](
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

  [no.CMD_LOGIN](
    ds,
    data: {
      user: string;
      auth_key: number;
      seed: number;
      emulator: number;
      sight_scope: number;
      version: string;
    },
  ) {
    ds.putString(data.user);
    ds.putLong(data.auth_key ?? 0);
    ds.putLong(data.seed);
    ds.putChar(data.emulator);
    ds.putChar(data.sight_scope);
    ds.putString(data.version);
    ds.putString('8c36096320cb1acb65a478d4a8430ddd');
    ds.putShort(0); // 网络状态
    ds.putChar(1); // 实名认证，参数1表示已实名，已成年，ADULT_TRUE
    ds.putString('6578B31A0D39E478E1E70A1E2BA2C431');
    ds.putString('com.gbits.Asktao.Mobilf');
    ds.putChar(0); // 红手指
    ds.putLong(4);
    ds.putChar(1);
  },

  [no.CMD_LOAD_EXISTED_CHAR](
    ds,
    data: {
      char_name: string;
    },
  ) {
    ds.putString(data.char_name);
    ds.putString('');
  },

  [no.CMD_CREATE_NEW_CHAR](
    ds,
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

  [no.CMD_LOGOUT](_ds, _data) {
    void 0;
  },

  [no.CMD_SWITCH_SERVER](
    ds,
    data: {
      serverName: string;
    },
  ) {
    ds.putString(data.serverName);
  },

  [no.CMD_TELEPORT](
    ds,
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

  [no.CMD_MULTI_MOVE_TO](
    ds,
    data: {
      id: number;
      map_id: number;
      map_index: number;
      count: number;
      dir: number;
      send_time: number;
      [key: string]: number;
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

  [no.CMD_GENERAL_NOTIFY](
    ds,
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

  [no.CMD_RANDOM_NAME](
    ds,
    data: {
      gender: number;
    },
  ) {
    ds.putChar(data.gender);
  },

  [no.CMD_C_END_ANIMATE](
    ds,
    data: {
      ans: number;
    },
  ) {
    ds.putLong(data.ans);
  },

  [no.CMD_SET_SETTING](
    ds,
    data: {
      key: string;
      value: number;
    },
  ) {
    ds.putString(data.key);
    ds.putShort(data.value);
  },

  [no.CMD_L_REQUEST_LINE_INFO](
    ds,
    data: {
      account: string;
    },
  ) {
    ds.putString(data.account);
  },

  [no.CMD_SET_STALL_GOODS](
    ds,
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

  [no.CMD_MARKET_SEARCH_ITEM](
    ds,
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

  [no.CMD_BUY_FROM_STALL](
    ds,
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

  [no.CMD_SYS_AUCTION_GOODS_LIST](_ds, _data) {
    void 0;
  },

  [no.CMD_SYS_AUCTION_BID_GOODS](
    ds,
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

  [no.CMD_GOLD_STALL_OPEN_MY](_ds, _data) {
    void 0;
  },

  [no.CMD_GOLD_STALL_OPEN](
    ds,
    data: {
      path: string;
      page: string;
    },
  ) {
    ds.putString(data.path);
    ds.putString(data.page);
  },

  [no.CMD_GOLD_STALL_PUT_GOODS](
    ds,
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

  [no.CMD_GOLD_STALL_REMOVE_GOODS](
    ds,
    data: {
      goods_gid: string;
    },
  ) {
    ds.putString(data.goods_gid);
  },

  [no.CMD_GOLD_STALL_SEARCH_GOODS](
    ds,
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

  [no.CMD_GOLD_STALL_BUY_GOODS](
    ds,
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

  [no.CMD_GOLD_STALL_TAKE_CASH](_ds, _data) {
    void 0;
  },

  [no.CMD_TRADING_SELL_ROLE](
    ds,
    data: {
      price: number;
      appointee: string;
    },
  ) {
    ds.putLong(data.price);
    ds.putString(data.appointee);
  },

  [no.CMD_TRADING_CANCEL_ROLE](
    ds,
    data: {
      gid: string;
    },
  ) {
    ds.putString(data.gid);
  },

  [no.CMD_CONFIRM_RESULT](
    ds,
    data: {
      result: string;
    },
  ) {
    ds.putString(data.result);
  },

  [no.CMD_OPER_SCENARIOD](
    ds,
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

  [no.CMD_QUIT_TEAM](_ds, _data) {
    void 0;
  },

  [no.CMD_REQUEST_JOIN](
    ds,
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

  [no.CMD_START_MATCH_TEAM_LEADER](
    ds,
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

  [no.CMD_L_START_RECHARGE](
    ds,
    data: {
      account: string;
      chargeType: number;
    },
  ) {
    ds.putString(data.account); // 账号
    ds.putShort(data.chargeType); // 充值类型
  },

  [no.CMD_L_CHARGE_LIST](
    ds,
    data: {
      account: string;
    },
  ) {
    ds.putString(data.account); // 账号
  },

  [no.CMD_L_START_BUY_INSIDER](
    ds,
    data: {
      account: string;
      type: number;
    },
  ) {
    ds.putString(data.account); // 账号
    ds.putChar(data.type); // 会员类型
  },

  [no.CMD_OPEN_MENU](
    ds,
    data: {
      id: number;
      type: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putChar(data.type);
  },

  [no.CMD_CLOSE_MENU](
    ds,
    data: {
      id: number;
    },
  ) {
    ds.putLong(data.id);
  },

  [no.CMD_SELECT_MENU_ITEM](
    ds,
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

  [no.CMD_EQUIP](
    ds,
    data: {
      pos: number;
      equip_part: number;
    },
  ) {
    ds.putChar(data.pos);
    ds.putChar(data.equip_part);
  },

  [no.CMD_APPLY](
    ds,
    data: {
      pos: number;
      amount: number;
    },
  ) {
    ds.putChar(data.pos);
    ds.putShort(data.amount);
  },

  [no.CMD_LEARN_SKILL](
    ds,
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

  [no.CMD_GOODS_BUY](
    ds,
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

  [no.CMD_EXCHANGE_GOODS](
    ds,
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

  [no.CMD_SHIMEN_TASK_DONATE](
    ds,
    data: {
      money: number;
    },
  ) {
    ds.putLong(data.money);
  },

  [no.CMD_GATHER_UP](
    ds,
    data: {
      id: number;
      para: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putChar(data.para);
  },

  [no.CMD_SELECT_CURRENT_PET](
    ds,
    data: {
      id: number;
      pet_status: number;
    },
  ) {
    ds.putLong(data.id);
    ds.putShort(data.pet_status);
  },

  [no.CMD_AUTO_FIGHT_SET_DATA](
    ds,
    data: {
      id: number;
    },
  ) {
    ds.putLong(data.id); // 对象id
    ds.putChar(2); // 没蓝情况下，普攻还是补蓝
    ds.putChar(1); // 当前使用的自动战斗索引，1 表示使用组合自动战斗，0 表示使用普通自动战斗
    ds.putChar(3); // 普通自动战斗动作
    ds.putLong(501); // 力破千钧
    ds.putShort(0); // 组合自动战斗条数
  },

  [no.CMD_CONSOLE_PASS_TASK_STATE](
    ds,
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

  [no.CMD_OTHER_MOVE_TO](
    ds,
    data: {
      id: number;
      map_id: number;
      count: number;
      dir: number;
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

  [no.CMD_QUERY_PARTYS](
    ds,
    data: {
      type: string;
      para: string;
    },
  ) {
    ds.putString(data.type);
    ds.putString(data.para);
  },

  [no.CMD_CREATE_PARTY](
    ds,
    data: {
      name: string;
      announce: string;
    },
  ) {
    ds.putString(data.name);
    ds.putString(data.announce);
  },

  [no.CMD_OPEN_ONLINE_MALL](ds, _data) {
    ds.putString('');
    ds.putString('');
  },

  [no.CMD_BUY_FROM_ONLINE_MALL](
    ds,
    data: {
      id: string;
      num: number;
    },
  ) {
    ds.putString(data.id); //编号
    ds.putShort(data.num); //数量num
    ds.putString('');
    ds.putString('');
  },

  [no.CMD_REQUEST_SERVER_STATUS](_ds, _data) {
    void 0;
  },

  [no.CMD_REFRESH_TASK_LOG](
    ds,
    data: {
      name: string;
    },
  ) {
    ds.putString(data.name);
  },

  [no.CMD_ANSWER_SECURITY_CODE](
    ds,
    data: {
      answer: number;
    },
  ) {
    ds.putLong(data.answer);
  },

  [no.CMD_MAILBOX_OPERATE](
    ds,
    data: {
      type: number;
      mailId: string;
      operate: number;
    },
  ) {
    ds.putShort(data.type);
    ds.putString2(data.mailId);
    ds.putShort(data.operate);
  },

  [no.MSG_BUY_SHUADAO_RUYI_POINT](
    ds,
    data: {
      num: number;
    },
  ) {
    ds.putChar(data.num);
  },

  [no.CMD_SET_SHUADAO_RUYI_STATE](
    ds,
    data: {
      type: number;
    },
  ) {
    ds.putChar(data.type);
  },

  [no.CMD_NEW_LOTTERY_DRAW](
    ds,
    data: {
      type: number;
    },
  ) {
    ds.putChar(data.type);
  },

  [no.CMD_SEVENDAY_GIFT_FETCH](
    ds,
    data: {
      type: number;
    },
  ) {
    ds.putChar(data.type);
  },

  [no.CMD_SELECT_CURRENT_MOUNT](
    ds,
    data: {
      petId: number;
    },
  ) {
    ds.putLong(data.petId);
  },

  [no.CMD_SET_RECOMMEND_ATTRIB](
    ds,
    data: {
      petId: number;
      con: number;
      wiz: number;
      str: number;
      dex: number;
    },
  ) {
    ds.putLong(data.petId);
    ds.putChar(data.con);
    ds.putChar(data.wiz);
    ds.putChar(data.str);
    ds.putChar(data.dex);
    ds.putChar(1);
    ds.putChar(2);
  },

  [no.CMD_ADMIN_STOP_COMBAT]: (
    ds,
    data: {
      gid: string;
    },
  ) => {
    ds.putString(data.gid);
  },

  [no.CMD_ADMIN_KICKOFF]: (
    ds,
    data: {
      roleName: string;
    },
  ) => {
    ds.putString(data.roleName);
  },

  [no.CMD_FRIEND_TELL_EX]: (
    ds,
    data: {
      name: string;
      gid: string;
      content: string;
    },
  ) => {
    ds.putShort(0);
    ds.putString(data.name);
    ds.putShort(0);
    ds.putShort(data.content.length); 
    ds.putString2(data.content);
    ds.putShort(0);
    ds.putString("0");
    ds.putLong(0);
    ds.putString2("");
    ds.putString(data.gid);
    ds.putString2(data.content);
  },

  [no.CMD_ADMIN_BLOCK_USER]: (
    ds,
    data: {
      name: string;
      gid: string;
      time: number;
      reason: string;
    },
  ) => {
    ds.putString(data.name);
    ds.putString(data.gid);
    ds.putLong(data.time);
    ds.putString(data.reason);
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
