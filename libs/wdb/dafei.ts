import type { WdAccountDafeiRegReqSchema } from '@wdt/schema';
import { encodeToGb2312, genChecksum, genRandomId } from '@wdt/wd-utils';
import dayjs from 'dayjs';
import { getCryptoPassword } from './account';
import type { WdKnex } from './knex';
import type { WDBTable } from './table';

/**
 * 注册大飞账号
 * @param wdKnex
 * @param param
 * @returns
 */
export const registerDafeiAccountService = async (
  wdKnex: WdKnex,
  param: WdAccountDafeiRegReqSchema
) => {
  const { account, password, roleName } = param;

  const sdk = wdKnex.useKnex('sdk');
  const adb = wdKnex.useKnex('adb');
  const ddb = wdKnex.useKnex('ddb');
  const mdb = wdKnex.useKnex('mdb');

  const adbAccount = `110001${account}`;

  const [sdkAccountRows] = await sdk.raw<[WDBTable.SdkAccountTable[]]>(
    'SELECT account FROM account WHERE account = ?',
    [account]
  );

  if (sdkAccountRows && sdkAccountRows.length > 0) {
    throw new Error('SDK 账号已存在');
  }

  const [adbAccountRows] = await adb.raw<[WDBTable.AdbAccountTable[]]>(
    'SELECT account FROM account WHERE account = ?',
    [adbAccount]
  );

  if (adbAccountRows && adbAccountRows.length > 0) {
    throw new Error('ADB 账号已存在');
  }

  const [gidInfoRows] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    'SELECT name FROM gid_info WHERE name = ?',
    [encodeToGb2312(roleName)]
  );

  if (gidInfoRows && gidInfoRows.length > 0) {
    throw new Error('角色名已存在, 请重新尝试');
  }

  const [loginDataRows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT name FROM login_data WHERE path = 'login' AND name = ?`,
    [adbAccount]
  );

  if (loginDataRows && loginDataRows.length > 0) {
    throw new Error('login_data name 已存在, 请重新尝试');
  }

  const [aaarows] = await adb.raw<[WDBTable.AaaTable[]]>(
    'select dist from aaa'
  );

  if (!aaarows?.[0]) {
    throw new Error('aaa 表不存在');
  }

  const { dist } = aaarows[0];

  const day = dayjs();

  const resultPwd = getCryptoPassword(account, password);

  await sdk.raw(
    'INSERT INTO account (account, password, ip, time, agent, money, pass) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      account,
      resultPwd,
      '127.0.0.1',
      day.format('YYYY-MM-DD HH:mm:ss'),
      'shanyoufusu',
      0,
      password,
    ]
  );

  const dadeiIns = new DafeiPipe({ ...param, dist });

  await ddb.raw(dadeiIns.account_data_sql);
  await ddb.raw(dadeiIns.buyback_data_sql);
  await ddb.raw(dadeiIns.gid_info_sql);
  await ddb.raw(dadeiIns.leave_msg_data_sql);
  await ddb.raw(dadeiIns.login_data_sql);
  // await ddb.raw(dadeiIns.lotto_data_sql);
  await ddb.raw(dadeiIns.push_info_sql);
  await ddb.raw(dadeiIns.stall_char_data_sql);
  await ddb.raw(dadeiIns.store_data_sql());
  await ddb.raw(dadeiIns.store_data_sql('card'));
  await ddb.raw(dadeiIns.store_data_sql('fasion_store'));
  await ddb.raw(dadeiIns.store_data_sql('furniture'));
  await ddb.raw(dadeiIns.store_data_sql('home_store'));
  await ddb.raw(dadeiIns.store_data_sql('tiangong'));
  await ddb.raw(dadeiIns.user_achieve_data_sql);
  await ddb.raw(dadeiIns.user_carry_data_sql);
  await ddb.raw(dadeiIns.user_container_data_sql);
  await ddb.raw(dadeiIns.user_data_sql);
  await ddb.raw(dadeiIns.user_digong_data_sql);
  await ddb.raw(dadeiIns.user_extra_data_sql);
  await ddb.raw(dadeiIns.user_friend_data_sql);
  await ddb.raw(dadeiIns.user_inn_data_sql);
  await ddb.raw(dadeiIns.user_snapshot_data_sql);
  await ddb.raw(dadeiIns.user_tiangong_data_sql);
  await mdb.raw(dadeiIns.char_info_sql);

  return {
    success: true,
  };
};

interface DataConfig extends WdAccountDafeiRegReqSchema {
  dist: string;
}

class DafeiPipe {
  static zipContent = (content: string) =>
    content.replace(/[\r\n]/g, '').replace(/\s+/g, '');

  constructor(data: DataConfig) {
    const day = dayjs();

    this.configData = {
      ...data,
      timeString: day.format('YYYYMMDDHHmmss'),
      year: day.year(),
      unixTime: day.unix(),
      adbAccount: `110001${data.account}`,
      gid: genRandomId(),
    };
  }

  configData: DataConfig & {
    timeString: string;
    adbAccount: string;
    gid: string;
    year: number;
    unixTime: number;
  };

  /**
   * INSERT INTO account_data SET
   */
  public get account_data_sql() {
    const { gid, adbAccount, timeString, unixTime, year } = this.configData;

    const account_data_content = DafeiPipe.zipContent(`([
      "welcome_draw": ([
          "login_time": ([
          ]),
          "login_require": ([
          ]),
          "login_count": ([
              "${gid}": 1,
          ]),
      ]),
      "shouchong_version": 1,
      "new_year_atd_data": ([
          "last_calc_login_num_ti": ([
              ${year}: ${unixTime},
          ]),
          "bonus_mail_flag": ([
          ]),
          "bonus_status": ([
          ]),
          "year_login_num": ([
              2024: 1,
          ]),
      ]),
  ])`);

    const account_data_checksum = genChecksum(
      `account${adbAccount}${account_data_content}`
    );

    return `INSERT INTO account_data SET 
      path='account',
      name='${adbAccount}',
      content='${account_data_content}',
      time='${timeString}',
      checksum='${account_data_checksum}'`;
  }

  /**
   * insert into buyback_data set
   */
  public get buyback_data_sql() {
    const { gid, timeString } = this.configData;

    const content = '({})';

    const checksum = genChecksum(`buyback_data${gid}${content}`);

    return `insert into buyback_data set 
      path='buyback_data',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into gid_info set
   */
  public get gid_info_sql() {
    const { gid, timeString, roleName } = this.configData;

    const showGid = gid.substring(5, 5 + 9);

    return `insert into gid_info set 
      gid='${gid}',
      show_gid='${showGid}',
      type='user',
      name='${encodeToGb2312(roleName)}',
      time='${timeString}'`;
  }

  /**
   * insert into leave_msg_data set
   */
  public get leave_msg_data_sql() {
    const { gid, timeString } = this.configData;

    const content = '([])';

    const checksum = genChecksum(`leave_msg${gid}${content}`);

    return `insert into leave_msg_data set 
      path='leave_msg',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into login_data set
   */
  public get login_data_sql() {
    const { gid, adbAccount, timeString } = this.configData;

    const content = DafeiPipe.zipContent(`([
      "rec_role": "${gid}",
      "create_tick": 418166,
      "create_time": 1720505596,
      "safe_lock": ([
          "unlock_ok": 0,
          "last_time": 1720505618,
      ]),
      "chars": ({
          "${gid}",
      }),
      "safe_status": 1,
      "is_internal": 0,
      "last_logout_time": 1720505618,
      "register_time": 0,
      "antiaddiction": ([
          "startup": 0,
          "last_online": 1720505618,
          "total_online": 10,
      ]),
      "adult_status": 1,
    ])`);

    const checksum = genChecksum(`login${adbAccount}${content}`);

    return `insert into login_data set 
      path='login',
      name='${adbAccount}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into lotto_data set
   */
  public get lotto_data_sql() {
    const { timeString, dist } = this.configData;

    const name = dayjs().format('YYYYMMDD');

    const content = DafeiPipe.zipContent(`([
      "open_reserve_money": "0",
      "status": 2,
      "start_time": 1720472400,
      "lotto_no": "20240709",
      "next_start_time": 1720532100,
      "tmp_sale_amount": "0",
      "enable_lotto": "1",
      "stop_sale_time": 1720530000,
      "leave_message_address": "${genRandomId()}@${dist}",
      "last_lotto_no": "",
      "end_time": 1720531800,
      "tmp_sale_money": "0",
      "clearing_time": 1720530600,
      "add_pool_money_times": 0,
      "open_pool_money": "0",
    ])`);

    const checksum = genChecksum(`lotto_data${name}${content}`);

    return `insert into lotto_data set 
      path='lotto_summary_data',
      name='${name}',
      content='${encodeToGb2312(content)}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into push_info set
   */
  public get push_info_sql() {
    const { gid, dist } = this.configData;

    const aw_token = `${genRandomId()}_${gid}@${dist}`;

    return `insert into push_info set 
      gid='${gid}',
      channel='110001',
      package='com.aa.qi.ye',
      state='1',
      settings='100110111111111100011000',
      aw_token='${encodeToGb2312(aw_token)}'`;
  }

  /**
   * insert into stall_char_data set
   */
  public get stall_char_data_sql() {
    const { gid } = this.configData;

    const cur_cash = '0';
    const goods_count = '0';

    const content = DafeiPipe.zipContent(`([
        "record": ([]),
        "stall": ({}),
        "last_active_time": 1720505609,
        "min_frozen_time": 0,
    ])`);

    const checksum = genChecksum(`${gid}${cur_cash}${goods_count}${content}`);

    return `insert into stall_char_data set 
      owner_gid='${gid}',
      cur_cash='${cur_cash}',
      goods_count='${goods_count}',
      misc='${content}',
      checksum='${checksum}'`;
  }

  /**
   * insert into store_data set
   */
  public store_data_sql(branch?: string) {
    const { gid, timeString } = this.configData;

    const flag = branch ? `branch='${branch}',` : '';

    const checksum = genChecksum(`store${gid}${branch ?? ''}([])`);

    return `insert into store_data set 
      path='store',
      name='${gid}',
      ${flag}
      content='([])',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_achieve_data set
   */
  public get user_achieve_data_sql() {
    const { gid, timeString } = this.configData;

    const content =
      '(["category_total":([]),"data":([601083:([]),601084:([]),601082:([]),601035:([1:0,3:1720505609,]),601036:([1:0,3:1720505609,]),601037:([1:0,3:1720505609,]),202001:([1:0,3:1720505609,]),202002:([1:0,3:1720505609,]),504045:([]),504044:([]),101056:([1:0,3:1720505609,]),101057:([1:0,3:1720505609,]),101058:([1:0,3:1720505609,]),101059:([1:0,3:1720505609,]),101060:([1:0,3:1720505609,]),101061:([1:0,3:1720505609,]),101062:([1:0,3:1720505609,]),101063:([1:0,3:1720505609,]),101064:([1:0,3:1720505609,]),101065:([1:0,3:1720505609,]),101066:([1:0,3:1720505609,]),101067:([1:0,3:1720505609,]),101051:([1:0,3:1720505609,]),101052:([1:0,3:1720505609,]),101053:([1:0,3:1720505609,]),101054:([1:0,3:1720505609,]),101055:([1:0,3:1720505609,]),102034:([1:0,3:1720505609,]),102033:([1:0,3:1720505609,]),102032:([1:0,3:1720505609,]),102044:([1:0,3:1720505609,]),102043:([1:0,3:1720505609,]),102042:([1:0,3:1720505609,]),102041:([1:0,3:1720505609,]),101008:([1:1,3:1720505609,]),101009:([1:1,3:1720505609,]),101010:([1:1,3:1720505609,]),101011:([1:1,3:1720505609,]),101012:([1:1,3:1720505609,]),101007:([1:1,3:1720505609,]),101006:([1:1,3:1720505609,]),101005:([1:1,3:1720505609,]),101004:([1:1,3:1720505609,]),101003:([1:1,3:1720505609,]),101002:([1:1,3:1720505609,]),101001:([1:1,3:1720505609,]),102021:([1:0,3:1720505609,]),102022:([1:0,3:1720505609,]),102023:([1:0,3:1720505609,]),102024:([1:0,3:1720505609,]),102031:([1:0,3:1720505609,]),102001:([1:0,3:1720505609,]),102002:([1:0,3:1720505609,]),102003:([1:0,3:1720505609,]),102004:([1:0,3:1720505609,]),102011:([1:0,3:1720505609,]),102012:([1:0,3:1720505609,]),102013:([1:0,3:1720505609,]),102014:([1:0,3:1720505609,]),401008:([]),401009:([]),401010:([]),401011:([]),401001:([]),401002:([]),401003:([]),401004:([]),401005:([]),401006:([]),401007:([]),402002:([1:0,3:1720505609,]),402003:([1:0,3:1720505609,]),402004:([1:0,3:1720505609,]),402005:([1:0,3:1720505609,]),402006:([1:0,3:1720505609,]),402007:([1:0,3:1720505609,]),403021:([1:0,3:1720505609,]),403022:([1:0,3:1720505609,]),403023:([1:0,3:1720505609,]),403001:([1:0,3:1720505609,]),403002:([1:0,3:1720505609,]),403003:([1:0,3:1720505609,]),403004:([1:0,3:1720505609,]),403005:([1:0,3:1720505609,]),105001:([1:0,3:1720505609,]),105002:([1:0,3:1720505609,]),105003:([1:0,3:1720505609,]),105004:([1:0,3:1720505609,]),]),"total":0,"enter_world_ver":1,"correct_flag":1,])';

    const checksum = genChecksum(`user_achieve${gid}${content}`);

    return `insert into user_achieve_data set 
      path='user_achieve',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_carry_data set
   */
  public get user_carry_data_sql() {
    const { gid, timeString } = this.configData;

    const content = '(["carry":([]),])';

    const checksum = genChecksum(`user_carry${gid}${content}`);

    return `insert into user_carry_data set 
      path='user_carry',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_container_data set
   */
  public get user_container_data_sql() {
    const { gid, timeString } = this.configData;

    const content = '(["pets":([]),"guards":([]),])';

    const checksum = genChecksum(`user_container${gid}${content}`);

    return `insert into user_container_data set 
      path='user_container',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_data set
   */
  public get user_data_sql() {
    const { gid, adbAccount, roleName, gender, timeString, ability, clazz } =
      this.configData;

    const content = DafeiPipe.zipContent(`([
        739: ([ "times": 5, "num": 1, ]),
        736: ({ 1, 0, 0, 0, 0, }),
        737: ([
            "qusan-zhangai": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "huanshi-bishen": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "diandao-cuoluan": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "shibu-kedang": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "shuanghan-zhihu": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "shihun-luopo": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "tianjiang-ganglin": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "tairan-ziruo": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "fuze-houshi": ([
                "nimbus": 0,
                "level": 1,
            ]),
            "hunyuan-zhili": ([
                "nimbus": 0,
                "level": 1,
            ]),
        ]),
        740: ([
            "nixue-huadun": ([
                "rate": 36,
                "whq": 1,
            ]),
            "zhican-daji": ([
                "rate": 39,
                "whq": 1,
            ]),
        ]),
        728: 5,
        730: ([
            "section": 130,
            "ver": 2,
            "season_no": 1,
            "camp": "西岐",
            "league_no": 1,
            "cap": 26021058,
            "signup_mail": 1,
        ]),
        731: 114078,
        735: 0,
        729: ([
            100: ([
                "steps": 958,
                5: 191,
                4: 2,
                3: 0,
                2: 0,
                1: 0,
            ]),
        ]),
        734: ([
            "exp": 4,
            "level": 3,
            "exp_to_next_level": 5,
        ]),
        696: ([
            "upload_times": 0,
        ]),
        695: 1,
        689: ([
            "index": 0,
        ]),
        672: ([
            "friend_info": U,
            "last_open_ti": 1723434767,
            "last_check_ti": 0,
        ]),
        686: 1,
        685: 1723434689,
        673: ([
            "new_et": 1686085200,
            "old_st": 1709845200,
            "mail": 1,
        ]),
        658: -37648,
        670: 1,
        667: -37648,
        665: "${roleName}",
        666: "${roleName}",
        664: 2000000000,
        656: -37648,
        647: 1,
        654: ([
            "friend_msg_data": 1,
            "user_tiangong": 1,
            "user_digong": 1,
        ]),
        648: 1,
        645: 0,
        644: 0,
        646: 0,
        653: 1723434767,
        655: ([
            "normal_store": 1,
            "card_store": 1,
            "fasion_store": 1,
            "tiangong_store": 1,
            "furniture_store": 1,
            "home_store": 1,
        ]),
        650: ({
            "",
            "大家好",
            "辛苦了",
            "谢谢",
            "刷道来人",
            "押镖求组",
        }),
        634: ({
        }),
        632: -37648,
        631: -37648,
        617: ([
            "zml_count": 0,
            "zm_times": 0,
        ]),
        610: ([
        ]),
        618: 1,
        613: ([
            "raise_bad": 0,
            "bad_gids": ({
            }),
            "score": 35,
            "raise_gids": ([
            ]),
            "ver": 1,
            "last_mark_bad_time": 1723410000,
            "day_raise_bad": ({
                0,
            }),
            "raise_good": 0,
            "raise_bad_all": 0,
            "calc_raise_num": 0,
            "calc_raise_time": 0,
            "last_red_score_ti": 0,
            "cob_good_num": 0,
            "today_add_score": 0,
        ]),
        593: ([
        ]),
        605: 0,
        599: ([
        ]),
        594: ([
        ]),
        582: ([
        ]),
        576: 0,
        578: ([
            "space": U,
            "money": U,
            "yangqi": U,
        ]),
        587: ([
        ]),
        566: ([
            "week_update_ti": 1723434767,
            "task_list": ({
                25,
                33,
                30,
                38,
                15,
                21,
            }),
            "bonus_list": ({
            }),
            "total_score": 0,
            "month_record": ({
            }),
            "month_update_ti": 1723434767,
            "week_record": ({
                33,
            }),
            "day_update_ti": 1723434767,
            "huoyjf100_times": 0,
        ]),
        562: 1,
        572: ([
            "basic_attrib": ([
                "max_life": 0,
                "speed": 0,
                "def": 0,
                "phy_power": 0,
                "mag_power": 0,
            ]),
            "equip_attrib": ([
            ]),
            "today_exp": 0,
            "exp_to_next_level": 250,
            "state": 1,
            "exp": 0,
            "yh_level": 1,
            "items": ([
                "冥海霞光": 200,
            ]),
            "layer": 0,
        ]),
        556: 1735678800,
        558: 1723434689,
        546: ([
            "map_data": ([
                1: ([
                    "bonus_type": 2,
                    "start_time": 0,
                    "status": 0,
                    "map_id": 3,
                    "cache_data": ({
                    }),
                    "compelte_tip_ti": 1723434689,
                    "succ_conds": ({
                        1,
                        8,
                        3,
                    }),
                    "cache_max_level": 135,
                    "cache_my_level": 0,
                ]),
                2: ([
                    "bonus_type": 2,
                    "start_time": 0,
                    "status": 0,
                    "map_id": 9,
                    "cache_data": ({
                    }),
                    "compelte_tip_ti": 1723434689,
                    "succ_conds": ({
                        1,
                        7,
                        9,
                    }),
                    "cache_max_level": 135,
                    "cache_my_level": 0,
                ]),
                3: ([
                    "bonus_type": 2,
                    "start_time": 0,
                    "status": 0,
                    "map_id": 13,
                    "cache_data": ({
                    }),
                    "compelte_tip_ti": 1723434689,
                    "succ_conds": ({
                        1,
                        19,
                        11,
                    }),
                    "cache_max_level": 135,
                    "cache_my_level": 0,
                ]),
            ]),
            "cookie": 1723434689,
            "item_data": ([
                5: 0,
                4: 0,
                3: 0,
                2: 0,
                1: 0,
            ]),
            "refresh_count": 5,
            "bonus_time": 0,
            "explore_time": 2,
        ]),
        542: 1723439574,
        540: ([
        ]),
        504: 0,
        500: 4,
        505: 1,
        483: 0,
        480: 0,
        482: 0,
        485: 0,
        484: 0,
        467: 3,
        470: ([
            "day": ([
                "fengsmc_tcjd": 0,
                "fengsmc_sjwz": 0,
                "fengsmc_xzsc": 0,
            ]),
        ]),
        469: ([
        ]),
        474: 0,
        479: ([
        ]),
        476: ([
            "exp_ware3": 0,
            "exp_ware": 0,
            "lock_time": 0,
            "today_fetch_times": 0,
            "exp_ware2": 0,
            "fetch_times": 0,
            "unlock_time": 0,
        ]),
        452: 1723439574,
        458: 1,
        459: ([
            "index": 0,
        ]),
        442: 1,
        435: 1723439582,
        441: 0,
        429: ([
            "search_time": 0,
            "age": -1,
            "sync_time": 1723438405,
            "lbs_city_time": 0,
            "lbs_gender": 1,
        ]),
        402: 1,
        403: 16,
        404: 16,
        409: 1723434689,
        413: ([
            "state": 1,
            "exp": 0,
            "polar_point": 0,
            "attrib_point": 0,
            "stage": 1,
            "exp_to_next_level": 1000,
        ]),
        386: 1250,
        397: ([
            "day_cancel_times": 0,
            "day_pub_times": 0,
            "mail_notify": 0,
        ]),
        396: ([
            "map_id": 5000,
            "room_name": "天墉城",
            "direction": 6,
            "room_ob": U,
            "x": 101,
            "y": 68,
        ]),
        388: 583,
        391: ([
            "remain_times": 5,
            "rank": 30001,
            "max_rank": 30001,
        ]),
        395: ([
            "today_fish_time": 0,
        ]),
        385: 0,
        369: ({
        }),
        380: ([
            "finish": 0,
            "limit": 12,
        ]),
        383: ([
        ]),
        382: ([
        ]),
        361: 1,
        352: ([
        ]),
        366: 1723434689,
        363: ([
            "left_amount": 74,
            "score": 44,
            "deadline": 2131995599,
            "last_time": 1723439098,
            "total_score": 44,
            "used_quota": ([
            ]),
        ]),
        341: ([
            "top_rank": 0,
            "today_join_times": 0,
        ]),
        342: 0,
        340: ([
            "max_polar_extra": 19,
            "type": 4,
            "level": 179,
            "exp_to_next_level": 1060480083,
            "exp": 0,
            "total": 16,
        ]),
        348: 0,
        343: 1,
        351: ([
        ]),
        339: 0,
        320: ([
            "max_life": 0,
            "speed": 0,
            "max_mana": 0,
            "def": 0,
            "phy_power": 0,
            "mag_power": 0,
        ]),
        330: 1723434707,
        332: 1723439574,
        307: ([
            2: ({
            }),
            1: ({
            }),
            4: ({
            }),
            5: ({
            }),
        ]),
        306: 0,
        292: ([
            "device_id": "oKBjBFmhk4Nim29UdKXGjq+349jyNxdsL0SzCDZ9LJmjdnnQZb4Y7z23+vEacqhNsIysaOmiD+AlZnUcyg7A6Q==",
            "start_time": 0,
            "used_time": 1545,
            "upload": 0,
        ]),
        303: 1,
        289: ([
            "last_reset_time": 1723439574,
            "end_time": 0,
            "get_cangbx_times": 0,
            "send_mail_cangbx": 0,
        ]),
        277: ([
            "任务": ([
                0: 15908,
                6: 267911168,
                5: 67043328,
                8: 120,
                1: 201326593,
            ]),
            "其他": ([
                0: -1004969462,
                1: 0,
            ]),
            "图标": ([
                0: -1192240129,
                1: -9699329,
                2: 54,
            ]),
            "指引": ([
                31: 16128,
                0: 46912,
                2: -2012313713,
                1: 4195016,
                3: 515,
            ]),
        ]),
        272: 0,
        282: ([
            "天墉城": 1723434796,
        ]),
        287: ([
            "cfs_open": 0,
            "xiulian_double_open": 0,
            "status": 0,
            "remain_ti": 0,
            "loyalty_push": 1,
            "task_name": "降妖",
            "artifact_push": 0,
            "team_push": 1,
            "zqhm_open": 0,
            "shuad_push": 0,
            "suad_push_time": 0,
            "jjrll_close": 0,
            "zqhm_close": 0,
            "cfs_close": 0,
            "life_mana_push": 1,
            "ad_trusteeship_start_ti": 0,
            "chubao_double_open": 0,
            "card_push": 1,
            "login_preview_key": "${genRandomId()}",
            "shuad_item_push": 0,
            "is_smart": 1,
            "idle_push": 1,
            "xuanshang_double_open": 0,
            "jjrll_open": 0,
            "ad_trusteeship_time": 0,
            "double_close": 0,
            "double_open": 0,
        ]),
        281: 0,
        278: 0,
        275: ([
            "day_time": 0,
            "score": 0,
            "show_level": 1,
            "ziqihongmeng_limit": 0,
            "last_insider": 0,
            "chongfeng-san_limit": 0,
            "飞仙渡邪": ([
                "times": ({
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                }),
                "runtime": ({
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                    ({
                    }),
                }),
            ]),
            "off_line": ([
                "jiji_status": 1,
                "double_status": 1,
                "leave_world_time": 1723439582,
                "time": 7200,
                "buy_time": 0,
                "chongfs_status": 1,
                "zqhm_status": 0,
            ]),
            "amt_state": 1,
        ]),
        274: ([
            "bonus_times": 0,
        ]),
        284: 0,
        279: 0,
        260: ([
        ]),
        269: ([
            "bonus_times": 0,
        ]),
        266: 0,
        257: 0,
        261: ([
            "wood": 0,
            "earth": 0,
            "water": 0,
            "total": 0,
            "fire": 0,
            "metal": 0,
        ]),
        265: ({
            5,
            4,
            2,
            3,
            1,
            0,
            5,
            1,
        }),
        268: ([
            "fight_time": 5,
        ]),
        264: ({
            0,
            0,
            3,
            1,
            0,
            1,
        }),
        252: ([
            "sign": 1723434689,
            "days": 1,
        ]),
        244: ([
            "day_time": 0,
        ]),
        249: 1723434767,
        250: ([
            "ti": 1723434689,
            "62": 1,
            "113": 1,
            "61": 1,
        ]),
        255: 135,
        247: 0,
        251: ([
            "total": 0,
        ]),
        240: 3,
        242: 1999995526,
        230: 0,
        235: ([
            "max_life": 0,
            "speed": 0,
            "def": 80,
            "max_mana": 0,
            "phy_power": 40,
            "mag_power": 23,
        ]),
        237: 10,
        239: 0,
        226: ([
            "14": ([
                "times": 0,
                "quota": 5,
            ]),
            "22": ([
                "quota": 6,
            ]),
            "43": ([
                "quota": 2147483637,
            ]),
            "52": ([
                "quota": 2147483637,
            ]),
            "54": ([
                "quota": 2147483637,
            ]),
            "53": ([
                "quota": 2147483637,
            ]),
            "15": ([
                "quota": 100,
            ]),
            "60": ([
                "quota": 2147483637,
            ]),
            "2": ([
                "quota": 10,
            ]),
            "9": ([
                "quota": 6,
            ]),
            "1": ([
                "quota": 6,
            ]),
        ]),
        231: 1,
        232: ([
            "fail_time": 0,
            "bonus": 1,
            "complete": 0,
        ]),
        212: 20,
        209: ([
            "status": 0,
            "last_bonus_time": 1723439582,
        ]),
        220: ([
            "dex": 0,
            "con": 0,
            "total": 0,
            "str": 0,
            "wiz": 0,
        ]),
        221: 1,
        195: ([
            "refuse_stranger_level": 70,
        ]),
        193: 0,
        194: 0,
        204: 2,
        192: ([
            "max_life": 0,
            "speed": 0,
            "def": 0,
            "tao": 0,
            "phy_power": 0,
            "mag_power": 0,
        ]),
        197: 0,
        196: 0,
        186: 0,
        176: 1725138000,
        177: 0,
        178: ([
        ]),
        185: ([
            "tao_ex": 0,
            "mon_tao_ex": 0,
            "exp": -1230354208,
            "die_times": 0,
            "mon_tao": 0,
            "start_time": 1723434689,
            "online_time": 1545,
            "tao": 0,
            "pot": 2001750000,
        ]),
        168: ([
            "exp": 36422,
        ]),
        167: ([
            "1": ([
                "end_time": 1748725200,
                "next_start_time": 1748725200,
            ]),
        ]),
        165: 1723439444,
        173: ([
            "unlock_ok": 0,
            "last_time": 1723439582,
        ]),
        172: 0,
        171: 0,
        174: 0,
        175: 0,
        170: 0,
        162: ([
        ]),
        166: 0,
        144: ([
            "victim_id": 24062,
            "multi_index": 0,
            "combat_pos": 8,
            "multi_data": ({
            }),
            "is_enemy": 1,
            "para": 13,
            "action": 3,
            "name": "泼皮",
        ]),
        159: ([
            "xuansrw_combat": 0,
            "zhuren_weile": 0,
            "challenge_guardian": 0,
            "xiulian": 0,
            "feixdx2": 0,
            "hanba-ruqin": 0,
            "feixdx": 0,
            "fetch_chubao": 0,
            "challenge_master": 0,
            "sxxf_zs_times": 0,
            "xiangyao": 0,
            "xuansrw": 0,
            "fumo2": 0,
            "fumo": 0,
            "reward_times": 0,
            "yasong_biaoyin": 0,
            "tongggk": 0,
            "douchong": 0,
            "sxxf_fx_times": 0,
            "wxll": 0,
            "party_quanquanle": 0,
            "tiangangxing": 0,
            "xiangyao2": 0,
            "shidao-dahui": 0,
            "chubao": 0,
            "jingjichang": 0,
            "bangpai-shouwei": 0,
            "sxxf_cs_times": 0,
            "qixinxieli": 0,
            "qisha": 0,
            "dishaxing": 0,
        ]),
        152: 0,
        148: 1723434767,
        149: "110001",
        133: ([
            "free_lottery_times": ([
                "mail_time": 1723434880,
                "act_start_time": 1671483600,
                "act_end_time": 1734642001,
            ]),
            "lingpo_lianbao": ([
                "log_xc_times": 0,
                "count": 0,
                "xc_times": 0,
                "sszhl_count": 0,
                "tip_mail": 1,
                "polar": 1,
                "level": 0,
                "state": 0,
                "act_start_time": 1721941200,
                "bonus_jbszlh": 0,
                "end_time": 0,
                "act_end_time": 1842901101,
                "log_lh_times": 0,
                "sxzhl_count": 0,
                "day_redpoint": 0,
            ]),
        ]),
        112: 0,
        114: 18,
        113: 0,
        111: 76392,
        109: 0,
        110: 1723439582,
        106: 0,
        100: ([
            "remain_times": 5,
            "rank": 0,
        ]),
        97: 0,
        108: 96,
        105: 0,
        99: 104,
        96: "fefRnSeTRIWcAfJnEQLDIg==",
        95: "${gid}",
        94: 0,
        89: 715,
        88: 0,
        87: "fefRnSeTRIWcAfJnEQLDIg==",
        86: 0,
        92: 0,
        90: 1545,
        85: 100,
        84: 695,
        83: 0,
        82: 6001,
        78: 2000000000,
        65: 0,
        79: 100,
        77: 135,
        76: 0,
        75: 135,
        66: ([
            "harmony": 0,
            "kindness": 0,
            "desc": "普普通通",
            "carefulness": 0,
            "courage": 0,
        ]),
        72: ([
            "login_time": 1723439574,
        ]),
        64: 1999995526,
        59: ([
            "convert": 1,
        ]),
        57: 234,
        52: 1724014800,
        51: ([
            "无显示": "",
        ]),
        50: 0,
        62: 0,
        63: 106424955,
        61: 0,
        58: 1723439582,
        56: ${gender},
        55: 0,
        53: "${adbAccount}",
        54: 6001,
        49: ${ability},
        48: 11255,
        45: 135,
        44: 536,
        39: 11255,
        35: 0,
        33: 0,
        47: 475358,
        46: 16674,
        41: 0,
        40: "${roleName}",
        38: ([
            "pot": 2001750000,
            "cash": 1000000000,
            "voucher": 750060,
        ]),
        37: 318,
        34: ([
            "妖魔道—勇擒鱼怪": ([
                "state": "0",
                "class": "妖魔道—勇擒鱼怪",
                "name": "妖魔道—勇擒鱼怪",
            ]),
            "鲲鹏变—北海事起": ([
                "state": "0",
                "class": "鲲鹏变—北海事起",
                "name": "鲲鹏变—北海事起",
            ]),
            "【指引】法宝": ([
                "state": "0",
                "class": "【指引】法宝",
                "name": "【指引】法宝",
            ]),
            "幻仙劫—离奇失踪": ([
                "state": "0",
                "class": "幻仙劫—离奇失踪",
                "name": "幻仙劫—离奇失踪",
            ]),
            "阴阳煞—东海疑云": ([
                "state": "0",
                "class": "阴阳煞—东海疑云",
                "name": "阴阳煞—东海疑云",
            ]),
            "【指引】奇门秘境": ([
                "state": "0",
                "class": "【指引】奇门秘境",
                "name": "【指引】奇门秘境",
            ]),
            "仙魔录—初现疑云": ([
                "state": "0",
                "class": "仙魔录—初现疑云",
                "name": "仙魔录—初现疑云",
            ]),
            "【地府】探寻地府": ([
                "state": "0",
                "class": "【地府】探寻地府",
                "name": "【地府】探寻地府",
            ]),
            "主线—浮生若梦": ([
                "state": "1",
                "class": "主线—浮生若梦",
                "name": "主线—浮生若梦",
            ]),
            "天劫第十劫": ([
                "state": "0",
                "class": "天劫第十劫",
                "name": "天劫第十劫",
            ]),
            "【天界】初入天界": ([
                "state": "0",
                "class": "【天界】初入天界",
                "name": "【天界】初入天界",
            ]),
            "【指引】了解帮派": ([
                "state": "0",
                "class": "【指引】了解帮派",
                "name": "【指引】了解帮派",
            ]),
            "【指引】了解安全锁": ([
                "state": "0",
                "class": "【指引】了解安全锁",
                "name": "【指引】了解安全锁",
            ]),
            "【指引】修行": ([
                "state": "0",
                "class": "【指引】修行",
                "name": "【指引】修行",
            ]),
            "山门考验之明智": ([
                "state": "0",
                "create_time": 1723434767,
                "class": "山门考验之明智",
                "name": "山门考验之明智",
                "refresh": 1,
            ]),
            "南天门试炼": ([
                "state": "0",
                "class": "南天门试炼",
                "name": "南天门试炼",
            ]),
            "伏魔记—突然事起": ([
                "state": "0",
                "class": "伏魔记—突然事起",
                "name": "伏魔记—突然事起",
            ]),
            "【附灵】真灵附体": ([
                "state": "0",
                "class": "【附灵】真灵附体",
                "name": "【附灵】真灵附体",
            ]),
            "month_card": ([
                "state": "0",
                "class": "month_card",
                "name": "month_card",
            ]),
            "【指引】竞技场": ([
                "state": "0",
                "class": "【指引】竞技场",
                "name": "【指引】竞技场",
            ]),
            "【指引】为民除暴": ([
                "state": "0",
                "class": "【指引】为民除暴",
                "name": "【指引】为民除暴",
            ]),
        ]),
        32: 1545,
        26: ([
            "interval": 1545,
            "last_move_time": 1723439574,
        ]),
        25: 715,
        24: "fefRnSeTRIWcAfJnEQLDIg==",
        22: 1723439582,
        21: 1723434689,
        17: 400,
        31: 2000000000,
        20: 0,
        19: ${clazz},
        16: 0,
        15: 135,
        12: 1723434689,
        11: 0,
        10: 1723496400,
        9: 135,
        8: 300,
        4: 0,
        3: 0,
        14: 1723439574,
        7: 2,
        5: 1,
        2: 16674,
        1: 100,
    ])`);

    const checksum = genChecksum(`user${gid}${content}`);

    return `insert into user_data set 
      path='user',
      name='${gid}',
      content='${encodeToGb2312(content)}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_digong_data set
   */
  public get user_digong_data_sql() {
    const { gid, timeString } = this.configData;

    const checksum = genChecksum(`user_digong${gid}([])`);

    return `insert into user_digong_data set 
      path='user_digong',
      name='${gid}',
      content='([])',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_extra_data set
   */
  public get user_extra_data_sql() {
    const { gid, timeString } = this.configData;

    const content =
      '(["cw_fsmc_data":([]),"position":(["room":"/lanxianzhen/lanxianzhen.c","dir":1,"x":21,"y":108,]),"fight_cap":(["today_max":793,"char_rec":([1:0,2:177,3:0,4:0,5:0,6:0,7:0,8:352,9:0,10:0,11:0,12:0,]),"char_max":793,"his_record_ti":1720472400,]),"settings":({({"",({57,0,1,}),({82,0,0,}),({85,0,1,}),({72,0,0,}),({32,0,0,}),({97,0,0,}),({96,0,0,}),({41,0,0,}),({71,0,1,}),({100,0,1,}),({75,0,0,}),({53,0,0,}),({62,0,0,}),({77,0,1,}),({55,0,0,}),({36,0,0,}),({60,0,1,}),({52,0,1,}),({54,0,0,}),({35,0,1,}),({43,0,0,}),({37,0,0,}),({68,0,0,}),({34,0,0,}),({90,0,1,}),({65,0,0,}),({89,0,1,}),({79,0,0,}),({73,0,0,}),({88,0,1,}),({47,0,127,}),({70,0,0,}),({103,0,1,}),({39,0,0,}),({74,0,0,}),({84,0,0,}),({83,0,0,}),({59,0,0,}),({45,0,0,}),({66,0,1,}),({33,0,0,}),({99,0,1,}),({87,0,1,}),({64,0,1,}),({48,0,127,}),({31,0,0,}),({80,0,0,}),({94,0,0,}),({91,0,1,}),({95,0,0,}),({49,0,0,}),({78,0,0,}),({58,0,1,}),({40,0,0,}),({63,0,1,}),({38,0,0,}),({56,0,0,}),({69,0,0,}),({61,0,0,}),({50,0,0,}),({98,0,0,}),({67,0,1,}),({42,0,0,}),({76,0,0,}),({30,0,1,}),({86,0,1,}),({102,0,0,}),({92,0,1,}),({93,0,1,}),({44,0,0,}),}),}),"child_data":([]),"skills":([]),])';

    const checksum = genChecksum(`user_extra${gid}${content}`);

    return `insert into user_extra_data set 
      path='user_extra',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_friend_data set
   */
  public get user_friend_data_sql() {
    const { gid, timeString } = this.configData;

    const content =
      '(["friend_group":({}),"lbs_friends":([]),"friends":(["5":([]),"8":([]),"7":([]),"4":([]),"3":([]),"2":([]),"1":([]),"6":([]),]),])';

    const checksum = genChecksum(`user_friend${gid}${content}`);

    return `insert into user_friend_data set 
      path='user_friend',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_inn_data set
   */
  public get user_inn_data_sql() {
    const { gid, timeString } = this.configData;

    const checksum = genChecksum(`user_inn${gid}([])`);

    return `insert into user_inn_data set 
      path='user_inn',
      name='${gid}',
      content='([])',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_snapshot_data set
   */
  public get user_snapshot_data_sql() {
    const { gid, timeString } = this.configData;

    const content =
      '(["temp_buf"::001D01310414363638434435303645333043434430303031463900010404D5E6C3FC001F020001002C0200010014030000000000AF030000000001CE030000000001CF030000000001D0030000000001D1030000000000D9030000000001560200000155010001B7010101B801010BD4030000002303ED010001ED0300000319000A030000002D0003030000002D001403000000000074070000000C0300000079000E030000004A000703000000A000AF030000000000280717710008030000003401220300000000000000000000:,"base_buf"::001D01310414363638434435303645333043434430303031463900010404D5E6C3FC001F020001002C0200010014030000000000AF030000000001CE030000000001CF030000000001D0030000000001D1030000000000D9030000000001560200000155010001B7010101B801010BD4030000002303ED010001ED0300000319000A030000002D0003030000002D001403000000000074070000000C0300000079000E030000004A000703000000A000AF030000000000280717710008030000003401220300000000000000000000:,])';

    const checksum = genChecksum(`user_snapshot_data${gid}${content}`);

    return `insert into user_snapshot_data set 
      path='user_snapshot_data',
      name='${gid}',
      content='${content}',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * insert into user_tiangong_data set
   */
  public get user_tiangong_data_sql() {
    const { gid, timeString } = this.configData;

    const checksum = genChecksum(`user_tiangong${gid}([])`);

    return `insert into user_tiangong_data set 
      path='user_tiangong',
      name='${gid}',
      content='([])',
      time='${timeString}',
      checksum='${checksum}'`;
  }

  /**
   * release_mdb.char_info
   */
  public get char_info_sql() {
    const {
      adbAccount,
      timeString,
      dist,
      gid,
      roleName,
      clazz,
      gender,
      ability,
    } = this.configData;
    const iconMap = {
      '1_1': 6001,
      '1_2': 7001,
      '2_1': 7002,
      '2_2': 6002,
      '3_1': 7003,
      '3_2': 6003,
      '4_1': 6004,
      '4_2': 7004,
      '5_1': 6005,
      '5_2': 7005,
    };

    const icon = iconMap[`${clazz}_${gender}`];

    const firstDayOfNextMonth = dayjs().add(1, 'month').startOf('month');

    const unixTimestamp = firstDayOfNextMonth
      .set('hour', 5)
      .set('minute', 0)
      .set('second', 0)
      .unix();

    return `insert into char_info set 
      update_time='${timeString}',
      dist='${dist}',
      gid='${gid}',
      name='${encodeToGb2312(roleName)}',
      account='${adbAccount}',
      create_time='${timeString}',
      first_login_time='${timeString}',
      last_login_time='${timeString}',
      last_logout_time='${timeString}',
      polar=${clazz},
      insider=10,
      level=135,
      tao=${ability},
      portrait=${icon},
      icon=${icon},
      gender=${gender},
      str=135,
      con=135,
      dex=135,
      wiz=135,
      phy_power=715,
      mag_power=715,
      speed=318,
      def=695,
      last_login_channel='110001',
      month_update_time=${unixTimestamp},
      encode_ver=1`;
  }
}
