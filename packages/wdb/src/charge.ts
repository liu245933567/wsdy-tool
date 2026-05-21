import type { WdAccountChargeReqSchema } from '@wdt/schema';
import { decodeGb2312, encodeToGb2312, genChecksum } from '@wdt/wd-utils';
import axios from 'axios';
import crypto from 'crypto';
import type { WdKnex } from './knex';
import type { WDBTable } from './table';

/**
 * 在线充值
 */
export const accountChargeOnlineService = async (
  wdKnex: WdKnex,
  param: WdAccountChargeReqSchema
) => {
  const adb = wdKnex.useKnex('adb');
  const ddb = wdKnex.useKnex('ddb');

  const { account, chargeAmount, gid, newIp } = param;

  const accountRow = await adb<WDBTable.AdbAccountTable>('account')
    .select(
      'dist',
      'gold_coin',
      'last_login_ip',
      'first_login_mac',
      'last_login_oaid'
    )
    .where('account', account)
    .first();

  if (!accountRow) {
    throw new Error('账号不存在');
  }

  const gidRow = await ddb<WDBTable.GidInfoTable>('gid_info')
    .select('name')
    .where('gid', gid)
    .first();

  if (!gidRow) {
    throw new Error('角色不存在');
  }

  const ccsRow = await adb<WDBTable.CcsTable>('ccs')
    .select('ip', 'httpd_port', 'http_ip')
    .first();

  if (!ccsRow) {
    throw new Error('ccs 不存在');
  }

  const { ip, httpd_port, http_ip } = ccsRow;

  const ipArr = http_ip.split(',');

  if (newIp && !ipArr.includes(newIp)) {
    ipArr.push(newIp);

    await adb<WDBTable.CcsTable>('ccs')
      .update({ http_ip: ipArr.join(',') })
      .where('ip', ip);
  }

  const dbChargeVerifyUrl = `http://${ip}:${httpd_port}/ChargeVerify`;

  const { gold_coin, last_login_ip, first_login_mac, last_login_oaid, dist } =
    accountRow;

  const roleName = gidRow.name;

  const cType = '110001';

  const price = chargeAmount;

  const amount = chargeAmount * 100;

  const code = gid.slice(0, -1);
  const num = Math.floor(Math.random() * (999 - 100 + 1)) + 100;
  const cTime = Math.floor(Date.now() / 1000);
  const id = code + cTime + num;

  const productId = `gold_coin_${amount}`;

  const length = 22;
  let imei = '';

  for (let i = 0; i < length; i++) {
    const num = Math.floor(Math.random() * 2) + 1;

    if (num === 1) {
      imei += String.fromCharCode(Math.floor(Math.random() * 26) + 65);
    } else {
      imei += String.fromCharCode(Math.floor(Math.random() * 26) + 97);
    }
  }

  const oldName = decodeGb2312(roleName);

  const misc = `([
    "mac":"${first_login_mac}",
    "gold_coin":${gold_coin},
    "ip":"${last_login_ip}",
    "os_ver":"9",
    "media":"${cType}",
    "from_gs":1,
    "name":"${oldName}",
    "oaid":"${last_login_oaid}",
    "line":1,
    "term_info":"0:emulator-DT1901A",
    "level":20,
    "org_account":"${account}",
    "imei":"${imei}==",
  ])`;

  const miscStr = misc.replace(/\s/g, '').replace(/\n/g, '');

  const status = 0;

  const times = 1;

  const checksum = genChecksum(
    `${id}${account}${gid}${price}${status}${productId}${cType}${cTime}${miscStr}`
  );

  await adb<WDBTable.ChargeOrderTable>('charge_order').insert({
    id,
    account,
    dist,
    gid,
    transaction_id: '',
    third_no: '',
    price,
    times,
    status,
    product_id: productId,
    channel_type: cType,
    create_time: cTime,
    update_time: new Date(),
    repush_time: new Date('0000-00-00 00:00:00'),
    encode_ver: 1,
    misc: encodeToGb2312(miscStr),
    checksum,
  });

  const params = {
    status: 'success',
    gameOrderNo: id,
    thirdNo: '',
    thirdAmount: amount,
    gameCoin: 0,
    currency: 'coin',
    message: '',
    sign: crypto
      .createHash('md5')
      .update(`success#${id}##leiting`)
      .digest('hex'),
    extInfo: '',
  };

  const data = {
    params: JSON.stringify(params),
  };

  const res = await axios.post(
    dbChargeVerifyUrl,
    new URLSearchParams(data).toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: '',
      },
    }
  );

  return res;
};
