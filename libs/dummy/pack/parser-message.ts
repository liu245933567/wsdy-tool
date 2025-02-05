/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { DataStream } from './data-stream';
import { fields } from './fields';
import { HEAD } from './head';

const FIELD_INT8 = 1; // 8bits signed byte
const FIELD_INT16 = 2; // 16bits signed short
const FIELD_INT32 = 3; // 32bits signed long
const FIELD_STRING = 4; // len(8-bits) - string
const FIELD_LONG_STRING = 5; // len(16-bits) - string
const FIELD_UINT8 = 6; // 8bits unsigned byte
const FIELD_UINT16 = 7; // 16bits unsigned short

const FIELDS_BASIC = 1; // 物品基础属性值
const FIELDS_VALUE = 2; // 物品加成属性值
const FIELDS_SCALE = 3; // 物品加成百分比

/**
 * 动态字段
 */
function buildFields(
  data: Record<string, unknown>,
  ds: DataStream,
  suffix?: string,
) {
  const count = ds.getShort();

  for (let i = 0; i < count; ++i) {
    let key = fields[ds.getShort()];
    if (suffix) {
      key = key + suffix;
    }

    if (key) {
      const type = ds.getChar();
      if (type == FIELD_INT8) {
        data[key] = ds.getSignedChar();
      } else if (type == FIELD_UINT8) {
        data[key] = ds.getChar();
      } else if (type == FIELD_INT16) {
        data[key] = ds.getSignedShort();
      } else if (type == FIELD_UINT16) {
        data[key] = ds.getShort();
      } else if (type == FIELD_INT32) {
        data[key] = ds.getSignedLong();
      } else if (type == FIELD_STRING) {
        data[key] = ds.getString();
      } else if (type == FIELD_LONG_STRING) {
        data[key] = ds.getString2();
      }
    }
  }
}

/**
 * 构造一个物品信息
 */
function buildItemInfo(
  data: Record<string, unknown>,
  ds: DataStream,
  suffix?: string,
) {
  const extra: Record<string, unknown> = {};
  const groupCount = ds.getShort();

  for (let i = 0; i < groupCount; ++i) {
    const groupNo = ds.getChar();
    const groupType = ds.getChar();
    if (groupType == FIELDS_BASIC) {
      buildFields(data, ds);
    } else {
      if (groupType == FIELDS_VALUE) {
        suffix = '_' + groupNo;
      } else if (groupType == FIELDS_SCALE) {
        suffix = '_scale_' + groupNo;
      }

      extra['' + groupNo + '_group'] = 1;
      buildFields(extra, ds, suffix);
    }
  }
  data.extra = extra;
}

// 构造一个技能信息
// function buildSkillBasicInfo(data: Record<string, unknown>, ds: DataStream) {
//   data.skill_no = ds.getShort();
//   data.skill_attrib = ds.getShort();
//   data.skill_level = ds.getShort();
//   data.level_improved = ds.getShort();
//   data.skill_mana_cost = ds.getShort();
//   data.range = ds.getShort();
//   data.max_range = ds.getShort();

//   // 获取消耗信息
//   const count = ds.getShort();
//   for (let i = 0; i < count; ++i) {
//     data['cost_' + ds.getString()] = ds.getLong();
//   }
// }

// 构造宠物信息
function buildPetInfo(data: Record<string, unknown>, ds: DataStream) {
  const count = ds.getShort();
  let j = 1;
  for (let i = 0; i < count; ++i) {
    const no = ds.getChar();
    const type = ds.getChar();
    if (type == FIELDS_BASIC) {
      buildFields(data, ds);
    } else {
      const groupData = { no: no };
      buildFields(groupData, ds);
      data['group_' + j] = groupData;

      j = j + 1;
    }
  }

  data.group_num = j - 1;
}

export const messageParser = {
  // 服务器也会发该命令
  [HEAD.CMD_ECHO]: (data: { peer_time: number; last_time: number }, ds) => {
    data.peer_time = ds.getLong();
    data.last_time = ds.getLong();
  },

  [HEAD.MSG_REPLY_ECHO](data: { peer_time: number }, ds: DataStream) {
    data.peer_time = ds.getLong();
  },
  [HEAD.MSG_CLIENT_DISCONNECTED](data: { result: number }) {
    data.result = 0;
  },
  [HEAD.MSG_CLIENT_CONNECTED](data: { result: number }) {
    data.result = 1;
  },

  [HEAD.MSG_L_ANTIBOT_QUESTION](
    data: {
      question: string;
    },
    ds,
  ) {
    data.question = ds.getString4() ?? '';
  },

  [HEAD.MSG_L_CHECK_USER_DATA](
    data: {
      result: number;
      cookie: string;
    },
    ds,
  ) {
    data.result = ds.getLong();
    data.cookie = ds.getString() ?? '';
  },

  [HEAD.MSG_L_AUTH](
    data: {
      type: string;
      result: number;
      auth_key: number;
      msg: string;
    },
    ds,
  ) {
    data.type = ds.getString() ?? '';
    data.result = ds.getLong();
    data.auth_key = ds.getLong();
    data.msg = ds.getString2() ?? '';
  },

  [HEAD.MSG_L_SERVER_LIST](
    data: {
      count: number;
      [k: string]: string | number;
    },
    ds,
  ) {
    data.count = ds.getShort();
    for (let i = 0; i < data.count; ++i) {
      data['id' + i] = ds.getShort();
      data['server' + i] = ds.getString() ?? '';
      data['ip' + i] = ds.getString() ?? '';
    }

    for (let i = 0; i < data.count; ++i) {
      data['status' + i] = ds.getShort();
    }
  },

  [HEAD.MSG_L_AGENT_RESULT](
    data: {
      result: number;
      privilege: number;
      ip: string;
      port: number;
      seed: number;
      authKey: number;
      id: number;
      serverName: string;
      serverStatus: number;
      msg: string;
    },
    ds,
  ) {
    data.result = ds.getLong();
    data.privilege = ds.getShort();
    data.ip = ds.getString() ?? '';
    data.port = ds.getShort();
    data.seed = ds.getLong();
    data.authKey = ds.getLong();
    data.id = ds.getShort();
    data.serverName = ds.getString() ?? '';
    data.serverStatus = ds.getChar();
    data.msg = ds.getString() ?? '';
  },

  [HEAD.MSG_ANSWER_FIELDS](data: Record<string, string>, ds) {
    const num = ds.getShort();
    for (let i = 0; i < num; ++i) {
      const key = fields[ds.getShort() as unknown as string];
      data[key] = ds.getString() ?? '';
    }
  },

  [HEAD.MSG_EXISTED_CHAR_LIST]: (
    data: {
      severState: number;
      count: number;
      [k: number]: {
        trading_state: number;
        name: string;
        gid: string;
      };
      openServerTime: number;
      account_online: number;
    },
    ds,
  ) => {
    data.severState = ds.getShort();
    data.count = ds.getShort();
    for (let i = 0; i < data.count; ++i) {
      const info: any = {};
      buildFields(info, ds);
      data[i] = info;
    }

    data.openServerTime = ds.getLong();
    data.account_online = ds.getChar();
  },

  [HEAD.MSG_SWITCH_SERVER](
    data: {
      result: number;
      msg: string;
    },
    ds,
  ) {
    data.result = ds.getShort();
    data.msg = ds.getString() ?? '';
  },

  [HEAD.MSG_SWITCH_SERVER_EX](
    data: {
      result: number;
      msg: string;
    },
    ds,
  ) {
    data.result = ds.getShort();
    data.msg = ds.getString() ?? '';
  },

  /** 跨服换线 */
  [HEAD.MSG_SPECIAL_SWITCH_SERVER_EX](
    data: {
      result: number;
      msg: string;
    },
    ds,
  ) {
    data.result = ds.getChar();
    data.msg = ds.getString() ?? '';
  },

  [HEAD.MSG_ENTER_GAME](
    data: {
      flag: number;
      dist: string;
      name: string;
      time: number;
      lineNum: number;
      corss_server_dist: number;
      time_zone: number;
    },
    ds,
  ) {
    data.flag = ds.getShort();
    data.dist = ds.getString()!;
    data.name = ds.getString()!;
    data.time = ds.getLong();
    data.lineNum = ds.getShort();
    data.corss_server_dist = ds.getChar();
    data.time_zone = ds.getSignedChar();
  },

  [HEAD.MSG_UPDATE](
    data: {
      id: number;
      [k: string]: unknown;
    },
    ds,
  ) {
    data.id = ds.getLong();
    buildFields(data, ds);
  },

  [HEAD.MSG_ENTER_ROOM](
    data: {
      map_id: number;
      map_name: string;
      room_show_name: string;
      x: number;
      y: number;
      dir: number;
      map_index: number;
      compact_map_index: number;
      floor_index: number;
      wall_index: number;
      is_safe_zone: number;
    },
    ds,
  ) {
    data.map_id = ds.getLong();
    data.map_name = ds.getString() ?? '';
    data.room_show_name = ds.getString() ?? '';
    data.x = ds.getShort();
    data.y = ds.getShort();
    data.dir = ds.getChar();
    data.map_index = ds.getLong();
    data.compact_map_index = ds.getShort();
    data.floor_index = ds.getChar();
    data.wall_index = ds.getChar();
    data.is_safe_zone = ds.getChar();
  },

  [HEAD.MSG_MOVED](
    data: {
      id: number;
      x: number;
      y: number;
      dir: number;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.x = ds.getShort();
    data.y = ds.getShort();
    data.dir = ds.getChar();
  },

  [HEAD.MSG_RANDOM_NAME](data, ds) {
    data.new_name = ds.getString() ?? '';
  },

  [HEAD.MSG_C_START_COMBAT](data, ds) {
    data.flag = ds.getShort();
  },

  [HEAD.MSG_C_END_COMBAT](data, ds) {
    data.flag = ds.getShort();
  },

  [HEAD.MSG_C_WAIT_COMMAND](data, ds) {
    data.flag = ds.getShort();
  },

  [HEAD.MSG_L_WAIT_IN_LINE](
    data: {
      line_name: string;
      expect_time: number;
      reconnet_time: number;
      location: number;
      count: number;
      keep_alive: number;
      need_wait: number;
      indsider_lv: number;
      gold_coin: number;
      status: number;
    },
    ds,
  ) {
    data.line_name = ds.getString() ?? '';
    data.expect_time = ds.getLong();
    data.reconnet_time = ds.getLong();
    data.location = ds.getLong();
    data.count = ds.getLong();
    data.keep_alive = ds.getChar();
    data.need_wait = ds.getSignedChar();
    data.indsider_lv = ds.getSignedChar();
    data.gold_coin = ds.getLong();
    data.status = ds.getChar();
  },

  [HEAD.MSG_DIALOG_OK](
    data: {
      msg: string;
      active: number;
      mode: number;
    },
    ds,
  ) {
    data.msg = ds.getString() ?? '';
    data.active = ds.getShort();
    data.mode = ds.getShort();
  },

  [HEAD.MSG_OTHER_LOGIN](data, ds) {
    data.result = ds.getShort();
    data.code = ds.getShort();
    data.msg = ds.getString();
  },

  // // 充值订单消息
  [HEAD.MSG_CHARGE_INFO](
    data: {
      order_id: string;
      notify_url: string;
      product_id: string;
      price: number;
    },
    ds,
  ) {
    data.order_id = ds.getString()!;
    data.notify_url = ds.getString()!;
    data.product_id = ds.getString()!;
    data.price = ds.getLong();
  },

  // // 通用的通知消息
  [HEAD.MSG_GENERAL_NOTIFY](
    data: {
      notify: number;
      para: string;
    },
    ds,
  ) {
    data.notify = ds.getShort();
    data.para = ds.getString()!;
  },

  // 更新宠物信息
  [HEAD.MSG_UPDATE_PETS](
    data: {
      count: number;
      [k: number]: {
        no: number;
        id: number;
        [k: string]: unknown;
      };
    },
    ds,
  ) {
    data.count = ds.getShort();
    for (let i = 0; i < data.count; ++i) {
      const info: {
        no: number;
        id: number;
        [k: string]: unknown;
      } = {
        no: ds.getChar(),
        id: ds.getLong(),
      };
      buildPetInfo(info, ds);
      data[i] = info;
    }
  },

  // 设置拥有者
  [HEAD.MSG_SET_OWNER](
    data: {
      id: number;
      owner_id: number;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.owner_id = ds.getLong();
  },

  // // 自己的摆摊信息
  [HEAD.MSG_STALL_MINE](
    data: {
      dealNum: number;
      sellCash: number;
      stallTotalNum: number;
      stallNum: number;
      items: Record<
        number,
        {
          name: string;
          id: string;
          price: number;
          pos: number;
          status: number;
          startTime: number;
          endTime: number;
        }
      >;
    },
    ds,
  ) {
    data.dealNum = ds.getShort();
    data.sellCash = Number(ds.getString());
    data.stallTotalNum = ds.getShort();
    data.stallNum = ds.getShort();
    data.items = {};
    for (let i = 0; i < data.stallNum; ++i) {
      const item = {
        name: ds.getString()!,
        id: ds.getString()!,
        price: ds.getLong(),
        pos: ds.getShort(),
        status: ds.getShort(),
        startTime: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getShort(),
        unidentified: ds.getChar(),
        amount: ds.getShort(),
        req_level: ds.getShort(),
        simple_para: ds.getString(),
        item_polar: ds.getChar(),
        can_change_price_count: ds.getChar(),
        init_price: ds.getLong(),
      };

      data.items[item.pos] = item;
    }
  },

  // 摆摊搜索结果
  [HEAD.MSG_MARKET_SEARCH_RESULT](
    data: {
      count: number;
      itemList: Record<
        number,
        {
          name: string;
          is_my_goods: number;
          id: string;
          price: number;
          state: number;
          startTime: number;
          endTime: number;
          level: number;
          unidentified: number;
          amount: number;
          req_level: number;
          simple_para: string;
          item_polar: number;
        }
      >;
    },
    ds,
  ) {
    data.count = ds.getShort();
    data.itemList = {};

    for (let i = 0; i < data.count; ++i) {
      const item = {
        name: ds.getString()!,
        is_my_goods: ds.getChar(),
        id: ds.getString()!,
        price: ds.getLong(),
        state: ds.getShort(),
        startTime: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getShort(),
        unidentified: ds.getChar(),
        amount: ds.getShort(),
        req_level: ds.getShort(),
        simple_para: ds.getString()!,
        item_polar: ds.getChar(),
      };

      data.itemList[i] = item;
    }
  },

  // 摆摊列表查询结果
  [HEAD.MSG_STALL_ITEM_LIST](
    data: {
      totalPage: number;
      cur_page: number;
      count: number;
      itemList: Record<
        number,
        {
          name: string;
          is_my_goods: number;
          id: string;
          price: number;
          status: number;
          startTime: number;
          endTime: number;
          level: number;
          unidentified: number;
          amount: number;
          req_level: number;
          simple_para: string;
          item_polar: number;
        }
      >;
    },
    ds,
  ) {
    data.totalPage = ds.getShort();
    data.cur_page = ds.getShort();
    data.count = ds.getShort();
    data.itemList = {};

    for (let i = 0; i < data.count; ++i) {
      const item = {
        name: ds.getString() ?? '',
        is_my_goods: ds.getChar(),
        id: ds.getString() ?? '',
        price: ds.getLong(),
        status: ds.getShort(),
        startTime: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getShort(),
        unidentified: ds.getChar(),
        amount: ds.getShort(),
        req_level: ds.getShort(),
        simple_para: ds.getString() ?? '',
        item_polar: ds.getChar(),
      };

      data.itemList[i] = item;
    }
  },

  // 自己的金元宝信息
  [HEAD.MSG_GOLD_STALL_MINE](
    data: {
      dealNum: number;
      sellCash: number;
      stallTotalNum: number;
      stallNum: number;
      items: Record<
        number,
        {
          name: string;
          id: string;
          price: number;
          pos: number;
          status: number;
          startTime: number;
          endTime: number;
          level: number;
          unidentified: number;
          req_level: number;
          simple_para: string;
          item_polar: number;
          can_change_price_count: number;
          init_price: number;
          flag_num: number;
          type: number;
        }
      >;
    },
    ds,
  ) {
    data.dealNum = ds.getShort();
    data.sellCash = Number(ds.getString());
    data.stallTotalNum = ds.getShort();
    data.stallNum = ds.getShort();
    data.items = {};
    for (let i = 0; i < data.stallNum; ++i) {
      const item = {
        name: ds.getString()!,
        id: ds.getString()!,
        price: ds.getLong(),
        pos: ds.getShort(),
        status: ds.getShort(),
        startTime: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getShort(),
        unidentified: ds.getChar(),
        req_level: ds.getShort(),
        simple_para: ds.getString()!,
        item_polar: ds.getChar(),
        can_change_price_count: ds.getChar(),
        init_price: ds.getLong(),
        flag_num: ds.getLong(),
        type: ds.getChar(),
      };
      data.items[item.pos] = item;
    }
  },

  // 金元宝搜索结果
  [HEAD.MSG_GOLD_STALL_SEARCH_GOODS](
    data: {
      count: number;
      itemList: Record<
        number,
        {
          name: string;
          is_my_goods: number;
          id: string;
          price: number;
          state: number;
          startTime: number;
          endTime: number;
          level: number;
          unidentified: number;
          req_level: number;
          simple_para: string;
          item_polar: number;
        }
      >;
    },
    ds,
  ) {
    data.count = ds.getShort();
    data.itemList = {};

    for (let i = 0; i < data.count; ++i) {
      const item = {
        name: ds.getString()!,
        is_my_goods: ds.getChar(),
        id: ds.getString()!,
        price: ds.getLong(),
        state: ds.getShort(),
        startTime: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getShort(),
        unidentified: ds.getChar(),
        req_level: ds.getShort(),
        simple_para: ds.getString()!,
        item_polar: ds.getChar(),
      };

      data.itemList[i] = item;
    }
  },

  // 金元宝列表查询结果
  [HEAD.MSG_GOLD_STALL_GOODS_LIST](
    data: {
      totalPage: number;
      cur_page: number;
      count: number;
      itemList: Record<
        number,
        {
          name: string;
          is_my_goods: number;
          id: string;
          price: number;
          status: number;
          startTime: number;
          endTime: number;
          level: number;
          unidentified: number;
          req_level: number;
          simple_para: string;
          item_polar: number;
        }
      >;
    },
    ds,
  ) {
    data.totalPage = ds.getShort();
    data.cur_page = ds.getShort();
    data.count = ds.getShort();
    data.itemList = {};

    for (let i = 0; i < data.count; ++i) {
      const item = {
        name: ds.getString()!,
        is_my_goods: ds.getChar(),
        id: ds.getString()!,
        price: ds.getLong(),
        status: ds.getShort(),
        startTime: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getShort(),
        unidentified: ds.getChar(),
        req_level: ds.getShort(),
        simple_para: ds.getString()!,
        item_polar: ds.getChar(),
      };

      data.itemList[i] = item;
    }
  },

  // 拍卖列表查询结果
  [HEAD.MSG_SYS_AUCTION_GOODS_LIST](
    data: {
      totalPage: number;
      page: number;
      count: number;
      goodsList: Record<
        number,
        {
          gid: string;
          name: string;
          price: number;
          endTime: number;
          level: number;
          sortIdex: number;
          isBidder: number;
          isBided: number;
        }
      >;
    },
    ds,
  ) {
    data.totalPage = ds.getShort();
    data.page = ds.getShort();
    data.count = ds.getShort();
    data.goodsList = {};

    for (let i = 0; i < data.count; ++i) {
      const goods = {
        gid: ds.getString()!,
        name: ds.getString()!,
        price: ds.getLong(),
        endTime: ds.getLong(),
        level: ds.getLong(),
        sortIdex: ds.getLong(),
        isBidder: ds.getChar(),
        isBided: ds.getChar(),
      };
      data.goodsList[i] = goods;
    }
  },

  // 竞拍返回刷新商品
  [HEAD.MSG_SYS_AUCTION_UPDATE_GOODS](
    data: {
      gid: string;
      name: string;
      price: number;
      endTime: number;
      level: number;
      sortIdex: number;
      isBidder: number;
      isBided: number;
    },
    ds,
  ) {
    data.gid = ds.getString()!;
    data.name = ds.getString()!;
    data.price = ds.getLong();
    data.endTime = ds.getLong();
    data.level = ds.getLong();
    data.sortIdex = ds.getLong();
    data.isBidder = ds.getChar();
    data.isBided = ds.getChar();
  },

  // 物品信息
  [HEAD.MSG_INVENTORY]: (
    data: {
      count: number;
      [k: number]: {
        pos: number;
        name: string;
        count: number;
        extra: Record<string, unknown>;
      };
    },
    ds,
  ) => {
    data.count = ds.getShort();
    for (let i = 0; i < data.count; ++i) {
      const item: any = {};

      item.pos = ds.getShort();
      if (item.pos <= 0) {
        item.pos = ds.getChar();
      }
      buildItemInfo(item, ds);
      item.extra = item.extra || {};
      item.extra.pos = item.pos;
      data[i] = item;
    }
  },

  // 在别的线路已经登陆
  [HEAD.MSG_ACCOUNT_IN_OTHER_SERVER](
    data: {
      result: number;
      msg: string;
    },
    ds,
  ) {
    data.result = ds.getChar();
    data.msg = ds.getString() ?? '';
  },

  [HEAD.MSG_SHOW_RECONNECT_PARA](
    data: {
      dist_name: string;
      end_time: number;
      msg: string;
    },
    ds,
  ) {
    data.dist_name = ds.getString() ?? '';
    data.end_time = ds.getLong();
    data.msg = ds.getString() ?? '';
  },

  [HEAD.MSG_NOTIFY_MISC_EX](
    data: {
      msg: string;
      time: number;
    },
    ds,
  ) {
    data.msg = ds.getString2()!;
    data.time = ds.getLong();
  },

  [HEAD.MSG_REPLY_SERVER_TIME](
    data: {
      servertime: number;
      flag: number;
    },
    ds,
  ) {
    data.servertime = ds.getLong();
    data.flag = ds.getLong();
  },

  [HEAD.MSG_CONFIRM_DLG](
    data: {
      tips: string;
      down_count: number;
    },
    ds,
  ) {
    data.tips = ds.getString() ?? '';
    data.down_count = ds.getLong();
  },

  [HEAD.MSG_L_START_LOGIN]: (
    data: {
      type: string;
      cookie: string;
    },
    ds,
  ) => {
    data.type = ds.getString()!;
    data.cookie = ds.getString()!;
  },

  [HEAD.MSG_PLAY_SCENARIOD](
    data: {
      id: number;
      name: string;
      portrait: number;
      pic_no: number;
      content: string;
      isComplete: number;
      isInCombat: number;
      playTime: number;
      task_type: string;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.name = ds.getString()!;
    data.portrait = ds.getShort();
    data.pic_no = ds.getShort();
    data.content = ds.getString2()!;
    data.isComplete = ds.getShort();
    data.isInCombat = ds.getChar();
    data.playTime = ds.getShort();
    data.task_type = ds.getString()!;
  },

  [HEAD.MSG_L_CHARGE_DATA](
    data: {
      order_id: string;
      notify_url: string;
      product_id: string;
      price: number;
    },
    ds,
  ) {
    data.order_id = ds.getString() ?? '';
    data.notify_url = ds.getString() ?? '';
    data.product_id = ds.getString() ?? '';
    data.price = ds.getLong();
  },

  [HEAD.MSG_APPEAR](
    data: {
      id: number;
      x: number;
      y: number;
      dir: number;
      icon: number;
      weapon_icon: number;
      type: number;
      sub_type: number;
      owner_id: number;
      leader_id: number;
      name: string;
      level: number;
      title: string;
      family: string;
      party: string;
      status: number;
      special_icon: number;
      org_icon: number;
      suit_icon: number;
      suit_light_effect: number;
      guard_icon: number;
      pet_icon: number;
      shadow_icon: number;
      shelter_icon: number;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.x = ds.getShort();
    data.y = ds.getShort();
    data.dir = ds.getShort();
    data.icon = ds.getLong();
    data.weapon_icon = ds.getLong();
    data.type = ds.getShort();
    data.sub_type = ds.getLong();
    data.owner_id = ds.getLong();
    data.leader_id = ds.getLong();
    data.name = ds.getString()!;
    data.level = ds.getShort();
    data.title = ds.getString()!;
    data.family = ds.getString()!;
    data.party = ds.getString()!;
    data.status = ds.getLong();
    data.special_icon = ds.getLong();
    data.org_icon = ds.getLong();
    data.suit_icon = ds.getLong();
    data.suit_light_effect = ds.getLong();
    data.guard_icon = ds.getLong();
    data.pet_icon = ds.getLong();
    data.shadow_icon = ds.getLong();
    data.shelter_icon = ds.getLong();
  },

  [HEAD.MSG_DISAPPEAR](
    data: {
      id: number;
      type: number;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.type = ds.getShort();
  },

  [HEAD.MSG_MENU_LIST](
    data: {
      id: number;
      portrait: number;
      pic_no: number;
      content: string;
      secret_key: string;
      name: string;
      attrib: number;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.portrait = ds.getLong();
    data.pic_no = ds.getShort();
    data.content = ds.getString2() ?? '';
    data.secret_key = ds.getString() ?? '';
    data.name = ds.getString() ?? '';
    data.attrib = ds.getChar();
  },

  [HEAD.MSG_TASK_PROMPT](
    data: Record<
      string,
      {
        task_type: string;
        task_desc: string;
        task_prompt: string;
        refresh: number;
        task_end_time: number;
        attrib: number;
        reward: string;
        show_name: string;
        task_extra_para: string;
        task_state: string;
        lastAnswer?: string;
      }
    >,
    ds: DataStream,
  ) {
    const count = ds.getShort();
    for (let i = 0; i < count; ++i) {
      const task_type = ds.getString() ?? '';
      const task_desc = ds.getString2() ?? '';
      const task_prompt = ds.getString2() ?? '';
      const refresh = ds.getShort();
      const task_end_time = ds.getLong();
      const attrib = ds.getShort();
      const reward = ds.getString2() ?? '';
      let show_name = ds.getString() ?? '';

      if ('' == show_name) show_name = task_type;

      const task_extra_para = ds.getString() ?? '';
      const task_state = ds.getString() ?? '';

      data[task_type] = {
        task_type,
        task_desc,
        task_prompt,
        refresh,
        task_end_time,
        attrib,
        reward,
        show_name,
        task_extra_para,
        task_state,
      };
    }
  },

  [HEAD.MSG_PLAY_INSTRUCTION](
    data: {
      guideId: number;
    },
    ds,
  ) {
    data.guideId = ds.getShort();
  },

  [HEAD.MSG_GOODS_LIST]: (
    data: {
      shipper: number;
      shopType: number;
      pk_add: number;
      discount: number;
      server_type: number;
      count: number;
      goods: Record<
        string,
        {
          goods_no: number;
          pay_type: number;
          name: string;
          value: number;
          level: number;
          type: number;
        }
      >;
      tax: number;
    },
    ds,
  ) => {
    data.shipper = ds.getLong();
    data.shopType = ds.getShort(); // 0为药店   1为杂货店
    data.pk_add = ds.getShort();
    data.discount = ds.getShort();
    data.server_type = ds.getShort();
    data.count = ds.getShort();

    data.goods = {};
    for (let i = 0; i < data.count; ++i) {
      const goods_no = ds.getShort();
      const pay_type = ds.getLong();
      const _itemCount = ds.getShort();
      const name = ds.getString();
      const value = ds.getLong();
      const level = ds.getShort();
      const type = ds.getChar(); // 商品分类，未分类时为 0

      if (!name) {
        continue;
      }

      data.goods[name] = {
        goods_no: goods_no,
        pay_type: pay_type,
        name: name,
        value: value,
        level: level,
        type: type,
      };
    }
    data.tax = ds.getShort();
  },

  [HEAD.MSG_OPEN_EXCHANGE_SHOP](
    data: {
      type: number;
      count: number;
      items: Record<
        string,
        {
          name: string;
          price: number;
          payName: string;
        }
      >;
    },
    ds,
  ) {
    data.type = ds.getChar();
    data.count = ds.getShort();
    data.items = {};
    for (let i = 0; i < data.count; ++i) {
      const item = {
        name: ds.getString() ?? '',
        price: ds.getLong(),
        payName: ds.getString() ?? '',
      };

      data.items[item.name] = item;
    }
  },

  [HEAD.MSG_SUBMIT_PET](
    data: {
      petName: string;
      petState: number;
      type: number;
    },
    ds,
  ) {
    data.type = ds.getShort();
    data.petName = ds.getString()!;
    data.petState = ds.getLong();
  },

  [HEAD.MSG_INSIDER_INFO](
    data: {
      vipType: number;
    },
    ds,
  ) {
    data.vipType = ds.getChar();
    ds.getLong();
    ds.getLong();
    ds.getChar();
    ds.getChar();
  },

  [HEAD.MSG_UPDATE_TEAM_LIST](
    data: {
      members: Record<
        number,
        {
          id: number;
          gid: string;
          suit_icon: number;
          weapon_icon: number;
          org_icon: number;
          card_name: string;
          card_end_time: number;
          light_effect_count: number;
          light_effect: Record<number, number>;
          suit_light_effect: number;
          recent_raise_bad: number;
          index: number;
        }
      >;
    },
    ds,
  ) {
    const count = ds.getShort();
    data.members = {};
    for (let i = 0; i < count; ++i) {
      const member: any = {};
      member.id = ds.getLong();
      member.gid = ds.getString();
      member.suit_icon = ds.getLong();
      member.weapon_icon = ds.getShort();
      member.org_icon = ds.getShort();
      buildFields(member, ds);
      member.card_name = ds.getString();
      member.card_end_time = ds.getLong();
      member.light_effect_count = ds.getChar();
      member.light_effect = {};
      for (let j = 0; j < member.light_effect_count; ++j) {
        ds.getLong();
      }
      member.suit_light_effect = ds.getLong();
      member.recent_raise_bad = ds.getLong();
      member.index = i;
      data.members[member.id] = member;
    }
  },

  [HEAD.MSG_MATCH_TEAM_STATE](
    data: {
      state: number;
      type: number;
    },
    ds,
  ) {
    data.state = ds.getSignedChar();
    if (0 != data.state) {
      data.type = ds.getChar();
    }
  },

  [HEAD.MSG_TEAM_MOVED](
    data: {
      id: number;
      x: number;
      y: number;
      map_id: number;
    },
    ds,
  ) {
    data.id = ds.getLong();
    data.x = ds.getShort();
    data.y = ds.getShort();
    data.map_id = ds.getLong();
  },

  [HEAD.MSG_MESSAGE_EX](
    data: {
      channel: number;
      id: number;
      name: string;
      msg: string;
      time: number;
      privilege: number;
      server_name: string;
      show_extra: number;
      compress: number;
      orgLength: number;
    },
    ds,
  ) {
    data.channel = ds.getShort();
    data.id = ds.getLong();
    data.name = ds.getString()!;
    data.msg = ds.getString2()!;
    data.time = ds.getLong();
    data.privilege = ds.getShort();
    data.server_name = ds.getString()!;
    data.show_extra = ds.getShort();
    data.compress = ds.getShort();
    data.orgLength = ds.getShort();

    // todo : 其它数据不关心
  },

  [HEAD.MSG_PARTY_LIST_EX](
    data: {
      type: string;
      count: number;
      partiesInfo: Record<
        number,
        {
          partyId: string;
          partyName: string;
          partyLevel: number;
          population: number;
          construct: number;
        }
      >;
    },
    ds,
  ) {
    data.type = ds.getString()!;
    data.count = ds.getShort();
    data.partiesInfo = {};

    for (let i = 0; i < data.count; ++i) {
      const party = {
        partyId: ds.getString()!, // 帮派ID
        partyName: ds.getString()!, // 帮派名称
        partyLevel: ds.getShort(),
        population: ds.getShort(),
        construct: ds.getLong(),
      };

      data.partiesInfo[i] = party;
    }
  },

  [HEAD.MSG_SYNC_MESSAGE](data, ds) {
    const dataLen = ds.getDataLen();
    const msgLen = ds.getShort();
    if (dataLen != msgLen) {
      // 消息格式不正确
      console.log('Invalid MSG_SYNC_MESSAGE');
      return;
    }

    data.sync_msg = ds.getShort();

    const msgStr = HEAD[data.sync_msg];
    if ('MSG_TASK_PROMPT' != msgStr) {
      // 不需要处理
      return;
    }

    const func = messageParser[data.sync_msg as 61663];
    if (!func) {
      // 没有解析函数
      return;
    }

    func(data, ds);
  },

  [HEAD.MSG_REQUEST_SERVER_STATUS](
    data: {
      count: number;
      list: Record<number, string>;
      size: number;
    },
    ds,
  ) {
    data.count = ds.getShort();
    data.list = {};
    data.size = 0;

    for (let i = 0; i < data.count; ++i) {
      ds.getShort();
      const name = ds.getString()!;
      ds.getString();
      const status = ds.getShort();

      if (status <= 4) {
        data.list[data.size] = name;
        ++data.size;
      }
    }
  },

  [HEAD.MSG_NOTIFY_SECURITY_CODE](
    data: {
      choices: number[];
      answer: string;
      finishTime: number;
      triggerTime: number;
    },
    ds,
  ) {
    data.choices = [ds.getLong(), ds.getLong(), ds.getLong(), ds.getLong()];
    data.answer = ds.getString() ?? '';
    data.finishTime = ds.getLong();
    data.triggerTime = ds.getLong();
  },
  // [HEAD.MSG_MAILBOX_REFRESH](data, ds) {
  //     let count = ds.getShort();
  //     for (var i = 0; i < count; ++i) {
  //         var info = {}
  //         info.id = ds.getString()
  //         info.type =ds.getShort()
  //         info.sender = ds.getString()
  //         info.title = ds.getString()
  //         info.msg =ds.getString2()
  //         info.attachment = ds.getString2()
  //         info.create_time = ds.getLong()
  //         info.expired_time = ds.getLong()
  //         info.status = ds.getShort();
  //         data[i] = info;
  //     }
  // }
} satisfies MessageParserType;

type MessageParserType<T = any> = Record<
  number,
  (data: T, ds: DataStream) => void
>;

export type MessageParser = typeof messageParser;

// 定义一个类型来提取处理函数的第一个参数类型
type ExtractDataType<T> = T extends (data: infer D, ds: DataStream) => void
  ? D
  : never;

// 创建一个映射类型，将每个消息处理函数映射到其数据类型
export type MessageEvent = {
  [K in keyof MessageParserType]: ExtractDataType<MessageParserType[K]>[];
};

export type MessageData<K extends keyof MessageParser> = ExtractDataType<
  MessageParser[K]
>;
