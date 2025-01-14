import { encodeToGb2312, genRandomId, genRandomString } from '@wdt/wd-utils';
import dayjs from 'dayjs';
import { WdKnex } from './knex';

/**
 * 生成排行榜信息
 * @param wdKnex
 * @param params
 * @returns
 */
export const genRankCharService = async (
  wdKnex: WdKnex,
  params: {
    level: number;
  }
) => {
  const { level } = params;
  const mdb = wdKnex.useKnex('mdb');
  const name = `扶苏${genRandomString(3)}`;

  await mdb.raw(`INSERT INTO rank_char_info SET 
      update_time='${dayjs().format('YYYYMMDDHHmmss')}',
      gid='${genRandomId()}',
      name='${encodeToGb2312(name)}',
      silver_coin='0',
      last_login_time='20210623104540',
      last_logout_time='20210623112512',
      polar='1',
      upgrade_type='2',
      insider='13',
      insider_end_time='1646859600',
      level='${level}',
      level_up_time='1591936028',
      upgrade_level='1',
      upgrade_level_up_time='1591936028',
      exp='1',
      tao='0',
      tao_ex='149876668',
      party_name='0',
      deny_login='0',
      last_privilege='0',
      icon='6001',
      cash='0',
      balance='0',
      gender='1',
      nice='40',
      title='${encodeToGb2312('清心寡欲')}',
      phy_power='11145',
      mag_power='11411',
      speed='2467',
      def='4284',
      kill_pkers='0',
      kill_officers='0',
      achieve='3620',
      be_deleted='0',
      month_update_time='1625086800',
      mon_tao='0',
      mon_tao_ex='0',
      last_mon_tao='0',
      last_mon_tao_ex='0',
      before_last_mon_tao='0',
      before_last_mon_tao_ex='0'
    `);

  return {
    success: true,
  };
};
