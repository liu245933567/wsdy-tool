import type { DataStream } from './data-stream';
import type { HEAD } from './head';

export interface SendData {
  [HEAD.CMD_TELEPORT]: {
    map_id: number;
    x: number;
    y: number;
  };
  // [HEAD.CMD_CHAT_EX]: {
  //   channel: number;
  //   comp: number;
  //   org_len: number;
  //   msg: string;
  //   duration: number;
  //   url: string;
  // };
  // [HEAD.CMD_ECHO]: {
  //   current_time: number;
  //   peer_time: number;
  // };
  // [HEAD.MSG_REPLY_ECHO]: {
  //   /** 重试时间 */
  //   reply_time: number;
  // };
  // [HEAD.CMD_L_CHECK_USER_DATA]: {
  //   data: string;
  // };
  // [HEAD.CMD_L_ACCOUNT]: {
  //   type: string;
  //   account: string;
  //   pwd: string;
  //   // oaid: string;
  //   // mac: string;
  //   // data: string;
  //   // lock: string;
  //   dist: string;
  //   channel: string;
  //   // auth3rd: number;
  //   // ver: string;
  // };
  // [HEAD.CMD_L_GET_SERVER_LIST]: {
  //   account: string;
  //   auth_key: number;
  //   dist: string;
  // };
  // [HEAD.CMD_L_CLIENT_CONNECT_AGENT]: {
  //   account: string;
  //   auth_key: number;
  //   server: string;
  // };
  // [HEAD.CMD_LOGIN]: {
  //   user: string;
  //   auth_key: number;
  //   seed: number;
  //   emulator: number;
  //   // sight_scope: number;
  //   version: string;
  //   clientid: string;
  //   signature: string;
  //   clientname: string;
  // };
  // [HEAD.CMD_LOAD_EXISTED_CHAR]: {
  //   char_name: string;
  // };
  // [HEAD.CMD_CREATE_NEW_CHAR]: {
  //   char_name: string;
  //   gender: number;
  //   polar: number;
  // };
  // [HEAD.CMD_RANDOM_NAME]: {
  //   gender: number;
  // };
  // [HEAD.CMD_L_REQUEST_LINE_INFO]: {
  //   account: string;
  // };
  // [HEAD.CMD_TRADING_CANCEL_ROLE]: {
  //   gid: string;
  // };
  // [HEAD.CMD_ADMIN_KICKOFF]: {
  //   roleName: string;
  // };
  // [HEAD.CMD_ADMIN_STOP_COMBAT]: {
  //   gid: string;
  // };
}

export type SendEvent = <C extends keyof SendData>(
  cmd: C,
  data: SendData[C],
) => void;

export type SendParser = {
  [K in keyof SendData]: (ds: DataStream, data: SendData[K]) => void;
};
