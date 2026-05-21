import { EditAddChildDataSchema } from '@wdt/schema';
import { ChildDataContent, UserDataContent } from '@wdt/wd-content';
import {
  decodeGb2312,
  encodeToGb2312,
  genChecksum,
  genRandomId,
} from '@wdt/wd-utils';
import dayjs from 'dayjs';
import { WdKnex } from './knex';
import { verifyRoleInlineService } from './online';
import { WDBTable } from './table';

/**
 * 添加房子数据
 * @param ddb
 * @param param
 * @returns
 */
export const addHouseDataService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    houseId: string;
    /** 完整的渠道账号 110001 开头的 */
    chanelAccount: string;
    roleName: string;
  }
) => {
  const { gid, chanelAccount, roleName } = param;
  const unixTime = dayjs().unix();
  const ddb = wdKnex.useKnex('ddb');

  const contentBefore = `
    ([
        "chuws_level": 2,
        "xiuls_level": 3,
        "type": 3,
        "owners": ([
            0: "${gid}",
        ]),
        "empty_flag": 255,
        "update_cleanliness_time": ${unixTime},
        "lianqs_level": 2,
        "owners_data": ([
            "${gid}": ([
                "gender": 1,
                "weapon_icon": 0,
                "effect_list": ({}),
                "time": ${unixTime},
                "suit_icon": 0,
                "account": "${chanelAccount}",
                "name": "${roleName}",
                "upgrade_type": 0,
            ]),
        ]),
        "wos_level": 2,
        "cleanliness": 100,
        "id": "${param.houseId}",
    ])
  `;

  const content = contentBefore.replace(/[\r\n]/g, '').replace(/\s+/g, '');

  const checksum = genChecksum(`house_data${param.houseId}${content}`);

  return ddb.raw(
    `INSERT INTO house_data SET path='house_data', name=?, branch='', content=?, time=?, checksum=?,memo=''`,
    [
      param.houseId,
      encodeToGb2312(content),
      dayjs.unix(unixTime).format('YYYYMMDDHHmmss'),
      checksum,
    ]
  );
};

export const queryChildrenService = async (
  wdKnex: WdKnex,
  params: {
    gid: string;
  }
) => {
  const ddb = wdKnex.useKnex('ddb');

  const [rows] = await ddb.raw<[WDBTable.LoginDataTable[]]>(
    `SELECT content, name FROM child_data WHERE content LIKE '%${params.gid}%'`
  );

  return {
    data:
      rows?.map((row) => {
        const content = decodeGb2312(row.content);
        const obj = new ChildDataContent(content);
        return {
          id: row.name,
          info: obj.getChildInfo(),
          content: content,
        };
      }) || [],
  };
};

export const addChildService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    children: EditAddChildDataSchema[];
  }
) => {
  const { gid, children } = param;

  const ddb = wdKnex.useKnex('ddb');

  await verifyRoleInlineService(wdKnex, { gid });

  const [userDataRows] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT * FROM user_data WHERE name = ?`,
    [gid]
  );

  if (!userDataRows?.[0] || userDataRows.length === 0) {
    throw new Error('角色信息查询失败');
  }

  const content = decodeGb2312(userDataRows[0].content);

  const ins = new UserDataContent(content);

  let houseId = genRandomId();

  if (ins.houseId) {
    houseId = ins.houseId;
  } else {
    await addHouseDataService(wdKnex, {
      gid,
      houseId,
      chanelAccount: ins.channelAccount,
      roleName: ins.roleName,
    });
    ins.addNewHouseInfo({ houseId });
  }

  const childIds: string[] = [];

  const excuteList = children.map((child) => {
    const childId = genRandomId();

    childIds.push(childId);

    const content = ChildDataContent.genNewChildDataContent({
      ...child,
      parentRoleGid: gid,
      houseId,
      childId,
    });

    const checksum = genChecksum(`child${childId}${content}`);

    return [
      'child',
      childId,
      '',
      encodeToGb2312(content),
      dayjs().format('YYYYMMDDHHmmss'),
      checksum,
      '',
    ];
  });

  const placeholders = excuteList.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
  const values = excuteList.flat();

  await ddb.raw(
    `insert into child_data (path, name, branch, content, time, checksum, memo) VALUES ${placeholders}`,
    values
  );

  childIds.forEach((i) => {
    ins.addChildId(i);
  });

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user${gid}${resultContent}`);

  await ddb.raw(`UPDATE user_data SET content=?,checksum=? WHERE name=?`, [
    encodeToGb2312(resultContent),
    checksum,
    gid,
  ]);

  return {
    success: true,
  };
};

export const childDeleteService = async (
  wdKnex: WdKnex,
  param: {
    gid: string;
    childId: string;
  }
) => {
  const { gid, childId } = param;

  const ddb = wdKnex.useKnex('ddb');

  await verifyRoleInlineService(wdKnex, { gid });

  const [userDataRows] = await ddb.raw<[WDBTable.GidInfoTable[]]>(
    `SELECT * FROM user_data WHERE name = ?`,
    [gid]
  );

  if (!userDataRows?.[0]) {
    throw new Error('角色信息查询失败');
  }
  const content = decodeGb2312(userDataRows[0].content);

  const ins = new UserDataContent(content);

  ins.deleteChildId(childId);

  const resultContent = ins.currentContent;

  const checksum = genChecksum(`user${gid}${resultContent}`);

  await ddb.raw(`UPDATE user_data SET content=?,checksum=? WHERE name=?`, [
    encodeToGb2312(resultContent),
    checksum,
    gid,
  ]);

  await ddb.raw(`DELETE FROM child_data WHERE name = ?`, [childId]);

  return {
    success: true,
  };
};
