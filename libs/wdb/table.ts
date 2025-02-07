// eslint-disable-next-line @typescript-eslint/no-namespace
export declare namespace WDBTable {
  interface AaaTable {
    aaa: string; // varchar(32) NOT NULL DEFAULT ''
    ip: string; // varchar(15) NOT NULL DEFAULT ''
    outer_ip: string; // varchar(15) NOT NULL DEFAULT ''
    port: number; // int(11) NOT NULL DEFAULT '0'
    telnet_port?: number | null; // int(11) DEFAULT NULL
    dist: string; // varchar(32) NOT NULL DEFAULT ''
    attrib?: string | null; // varchar(255) DEFAULT NULL
    num: number; // int(11) NOT NULL DEFAULT '0'
    id: number; // int(11) NOT NULL DEFAULT '0'
    error_password_times: number; // int(11) NOT NULL DEFAULT '5'
    busy_time: number; // int(11) NOT NULL DEFAULT '600'
    client_per_ip: number; // int(11) NOT NULL DEFAULT '0'
    auth_3rd_url: string; // varchar(255) NOT NULL DEFAULT ''
    activate_aaa_ip: string; // varchar(15) NOT NULL DEFAULT ''
    ecard_fill_url: string; // varchar(255) NOT NULL DEFAULT ''
    ecard_resend_url: string; // varchar(255) NOT NULL DEFAULT ''
    ecard_web_status_url: string; // varchar(255) NOT NULL DEFAULT ''
    antibot_server?: string | null; // varchar(255) DEFAULT NULL
    antibot_action?: string | null; // varchar(255) DEFAULT NULL
    passpod_server?: string | null; // varchar(255) DEFAULT NULL
    auth_server?: string | null; // varchar(255) DEFAULT NULL
    coin_trade_server: string; // varchar(255) NOT NULL DEFAULT 'transfer.gyyx.cn:81'
    recharge_url: string; // varchar(255) NOT NULL DEFAULT ''
    inquiry_url: string; // varchar(255) NOT NULL DEFAULT ''
    vip_sms_url: string; // varchar(255) NOT NULL DEFAULT ''
    phone_sms_url: string; // varchar(255) NOT NULL DEFAULT ''
    enable_channels?: string | null; // text
    disable_active_channels?: string | null; // text
  }

  interface DdbAccCompTable {
    id: string; // varchar(32) NOT NULL
    update_time: string; // varchar(32) NOT NULL
    party_iid: string; // varchar(32) NOT NULL
    account: string; // varchar(64) NOT NULL
    dist: string; // varchar(32) NOT NULL
    comp: string; // varchar(255) NOT NULL
    gid: string; // varchar(32) NOT NULL
    type: number; // tinyint(4) NOT NULL
    ip: string; // varchar(32) NOT NULL
    checksum: number; // int(32) NOT NULL
    used: number; // int(2) NOT NULL
    send_time: string; // varchar(32) NOT NULL
    request_time: string; // varchar(32) NOT NULL
    valid_time: number; // int(10) NOT NULL
    para: string; // text NOT NULL
    mail_title: string; // text NOT NULL
    mail_content: string; // text NOT NULL
    mail_memo: string; // text NOT NULL
    memo: string; // text NOT NULL
  }

  interface ChatHistoryTable {
    id: number;
    update_time: Date;
    dist: string;
    server: string;
    account: string;
    gid: string;
    name: string;
    level: number;
    recv_gid: string;
    channel?: number | null;
    msg?: string | null;
    voice_url?: string | null;
    ip: string;
    mac: string;
  }

  interface MailTable {
    id: string; // varchar(32) -> string
    sender: string; // varchar(32) -> string
    to_gid: string; // varchar(32) -> string
    status: number; // int(4) -> number
    title: string; // varchar(64) -> string
    type: number; // int(4) -> number
    log_type: number; // tinyint(4) -> number
    create_time: number; // int(11) -> number or null (assuming timestamp format)
    expired_time: number | null; // int(11) -> number or null (assuming timestamp format)
    attachment: string; // text -> string
    fetch_mark: string; // varchar(64) -> string
    misc: string; // text -> string
    checksum: number | null; // int(11) -> number or null
  }

  interface Config {
    version: string; // varchar(32) 对应 TypeScript 中的 string 类型
    dist: string; // varchar(255) 对应 TypeScript 中的 string 类型
    section: string; // varchar(32) 对应 TypeScript 中的 string 类型
    name: string; // varchar(32) 对应 TypeScript 中的 string 类型
    value: string; // text 类型在 TypeScript 中通常也表示为 string，尽管它可能包含更长的文本
    checksum: string; // varchar(32) 对应 TypeScript 中的 string 类型
    memo?: string | null; // text 类型，在 TypeScript 中为可选的 string，或使用 null 表示无值
    // 注意：在 TypeScript 中，我们不会为 PRIMARY KEY 或其他数据库约束创建专门的属性
  }

  type ConfigTable = Config;

  interface GidInfoTable {
    gid: string;
    name: string;
    content: string;
  }

  interface CcsTable {
    ip: string;
    http_ip: string;
    httpd_port: number;
  }

  interface ChargeOrderTable {
    id: string; // varchar(32) NOT NULL
    account: string; // varchar(64) NOT NULL
    dist: string; // varchar(32) NOT NULL DEFAULT ''
    gid: string; // varchar(32) NOT NULL
    transaction_id: string; // varchar(128) NOT NULL DEFAULT ''
    third_no: string; // varchar(64) NOT NULL
    price: number; // int(11) NOT NULL
    times: number; // tinyint(4) NOT NULL DEFAULT '1'
    status: number; // smallint(4) NOT NULL
    product_id: string; // varchar(32) NOT NULL
    channel_type: string; // varchar(32) NOT NULL
    create_time: number; // int(11) NOT NULL
    update_time: Date; // timestamp NOT NULL
    repush_time: Date; // timestamp NOT NULL
    encode_ver: number; // int(11) NOT NULL DEFAULT '0'
    misc: string; // text NOT NULL
    checksum: number; // int(11) NOT NULL
  }

  interface UserContainerDataTable {
    path: string; // varchar(128) NOT NULL DEFAULT ''
    name: string; // varchar(128) NOT NULL DEFAULT ''
    branch: string; // varchar(128) NOT NULL DEFAULT ''
    content: string; // text NOT NULL
    time: string; // varchar(14) NOT NULL DEFAULT ''
    checksum: number; // int(32) NOT NULL DEFAULT '0'
    memo?: string; // text, nullable
  }

  type UserDataTable = UserContainerDataTable;

  interface AdbAccountTable {
    account: string; // varchar(64), NOT NULL DEFAULT ''
    update_time: Date; // timestamp, NOT NULL with current timestamp on update
    dist: string; // varchar(32), NOT NULL DEFAULT ''
    blocked_time: string; // varchar(14), NOT NULL DEFAULT '0'
    blocked_reason: string; // varchar(128), NOT NULL DEFAULT ''
    temp_blocked_time: string; // varchar(14), NOT NULL DEFAULT ''
    temp_blocked_reason: string; // varchar(128), NOT NULL DEFAULT ''
    password: string; // varchar(32), NOT NULL DEFAULT ''
    protect: string; // varchar(32), NOT NULL DEFAULT ''
    auto_lock: number; // int(11), NOT NULL DEFAULT '0'
    locked: string; // varchar(14), NOT NULL DEFAULT ''
    gold_coin: number; // int(11), NOT NULL DEFAULT '0'
    gift_gold_coin: number; // int(11), NOT NULL DEFAULT '0'
    limit_trade_coin: number; // int(11), NOT NULL DEFAULT '0'
    trade_lock_time: string; // varchar(14), NOT NULL DEFAULT ''
    name: string; // varchar(32), NOT NULL DEFAULT ''
    birthday: string; // varchar(8), NOT NULL DEFAULT ''
    id_type: string; // varchar(32), NOT NULL DEFAULT ''
    id_num: string; // varchar(32), NOT NULL DEFAULT ''
    tel: string; // varchar(32), NOT NULL DEFAULT ''
    mobile: string; // varchar(32), NOT NULL DEFAULT ''
    email: string; // varchar(32), NOT NULL DEFAULT ''
    time: number; // int(11), NOT NULL DEFAULT '0'
    active_time: string; // varchar(14), NOT NULL DEFAULT ''
    active_ip: string; // varchar(128), NOT NULL DEFAULT ''
    active_mac: string; // varchar(256), NOT NULL DEFAULT ''
    first_login_time: string; // varchar(14), NOT NULL DEFAULT ''
    privilege: 0 | 300 | 1000; // int(11) unsigned, NOT NULL DEFAULT '0'
    account_id: string; // varchar(32), NOT NULL DEFAULT ''
    permit_ip: string; // varchar(128), NOT NULL DEFAULT ''
    permit_id: string; // varchar(128), NOT NULL DEFAULT ''
    ip: string; // varchar(15), NOT NULL DEFAULT ''
    adult: number; // tinyint(4), NOT NULL DEFAULT '1'
    checksum: string; // varchar(32), NOT NULL DEFAULT ''
    coin_password: string; // varchar(32), NOT NULL DEFAULT ''
    unlock_coin_password_time: string; // varchar(14), NOT NULL DEFAULT ''
    org_password: string; // varchar(32), NOT NULL DEFAULT ''
    org_permit_ip: string; // varchar(128), NOT NULL DEFAULT ''
    last_login_time: string; // varchar(14), NOT NULL DEFAULT ''
    last_login_ip: string; // varchar(128), NOT NULL DEFAULT ''
    last_login_id: string; // varchar(256), NOT NULL DEFAULT ''
    last_login_oaid: string; // varchar(256), NOT NULL DEFAULT ''
    presentee: number; // tinyint(4), NOT NULL DEFAULT '0'
    reg_date: string; // varchar(14), NOT NULL DEFAULT ''
    active_path: number; // tinyint(4), NOT NULL DEFAULT '0'
    trade_coin: number; // int(11), NOT NULL DEFAULT '0'
    last_trade_coin: string; // varchar(14), NOT NULL DEFAULT ''
    consum_coin: number; // int(11), NOT NULL DEFAULT '0'
    last_consum_coin: string; // varchar(14), NOT NULL DEFAULT ''
    memo?: string; // text, 可为 NULL
    first_login_mac: string; // varchar(256), NOT NULL DEFAULT ''
    last_login_bonus_time: string; // varchar(14), NOT NULL DEFAULT ''
    event: string; // varchar(256), NOT NULL DEFAULT ''
    recharge: number; // int(11) unsigned, NOT NULL DEFAULT '0'
    charge_info?: string; // text, 可为 NULL
    charge_times?: string; // text, 可为 NULL
    comeback_act_endtime: number; // int(11), NOT NULL DEFAULT '0'
    changing_account?: string | null; // varchar(64), 可为 NULL
    charge_data?: string; // text, 可为 NULL
    last_update_identifier: string; // varchar(32), NOT NULL DEFAULT ''
    encode_ver: number; // int(11), NOT NULL DEFAULT '0'
  }

  interface SdkAccountTable {
    id: number; // int(10) unsigned, AUTO_INCREMENT
    account: string; // varchar(255), 可为 NULL
    password?: string | null; // varchar(255), 可为 NULL
    ip?: string | null; // varchar(255), 可为 NULL
    time?: Date | null; // datetime, 可为 NULL
    agent?: string | null; // varchar(255), 可为 NULL
    money?: string | null; // varchar(255), 可为 NULL
    pass: string; // varchar(255), 可为 NULL
    json_remark?: string | null; // varchar(2000), 可为 NULL
  }

  interface MailConfigTable {
    id: string;
    mail_type: number;
    enable: number;
    start_time: string;
    end_time: string;
    interval_time: number;
    min_level?: number;
    max_level?: number;
    channel: string;
    mail_title: string;
    mail_content: string;
    attachment: string;
    valid_time: number;
  }

  interface TableNameTable {
    table_name: string;
  }

  interface CountTable {
    count: number;
  }

  interface LoginDataTable {
    path: string;
    name: string;
    content: string;
  }

  interface ServerTable {
    server: string; // varchar(32) NOT NULL DEFAULT ''
    alias: string; // varchar(32) NOT NULL
    ip: string; // varchar(15) NOT NULL DEFAULT ''
    outer_ip?: string | null; // varchar(15) DEFAULT NULL
    port: number; // int(11) NOT NULL DEFAULT '0'
    telnet_port?: number | null; // int(11) DEFAULT NULL
    max_user: number; // int(11) NOT NULL DEFAULT '1500'
    dist: string; // varchar(32) NOT NULL DEFAULT ''
    enable: number; // int(11) NOT NULL
    when_iid_duplicated: string; // varchar(32) NOT NULL DEFAULT ''
    when_challenge_failed: string; // varchar(32) NOT NULL DEFAULT 'punish_ex'
    when_found_cheater: string; // varchar(32) NOT NULL DEFAULT ''
    punish_id: number; // int(11) NOT NULL DEFAULT '0'
    save_when_coin_cost: number; // int(11) NOT NULL DEFAULT '0'
    charge_level: number; // int(11) NOT NULL DEFAULT '0'
    charge_interval: number; // int(11) NOT NULL DEFAULT '0'
    id: number; // int(11) NOT NULL
    ahserver: string; // varchar(32) NOT NULL DEFAULT ''
    ip_wt: string; // varchar(15) NOT NULL DEFAULT ''
    ip_dx: string; // varchar(15) NOT NULL DEFAULT ''
    enable_multi_ip: number; // tinyint(4) NOT NULL DEFAULT '0'
    server_type: number; // int(11) NOT NULL DEFAULT '0'
    global_services: string; // varchar(256) NOT NULL DEFAULT ''
  }

  interface AppointedMailTable {
    id: string; // varchar(32) NOT NULL
    send_time: number; // int(11) NOT NULL
    duration_time: number; // int(11) NOT NULL
    mail_title: string; // varchar(32) NOT NULL
    mail_content: string; // text NOT NULL
    attachment: string; // text NOT NULL
    char_gids: string; // text NOT NULL
  }
}
