import { AddChildDataSchema } from '@wdt/schema';
import { BaseContent } from './base';

type Shape = {
  speed_shape: number;
  mana_shape: number;
  life_shape: number;
  mag_shape: number;
  phy_shape: number;
};

interface ChildDataContentParse {
  /** 固定值 小娃娃 */
  102: string;
  /** 固定值 小娃娃 */
  101: string;
  /** 计算的成长 */
  86: Shape;
  /** 是否飞升 */
  87?: 1;
  /** 玩具 */
  75?: [string, number][];
  /** 填写的成长 */
  91?: Shape;
  /** 角色 ID */
  68: string;
  /** 心法残卷 */
  74: number;
  /** 道法残卷 */
  73: number;
  /** 门派  */
  65: 1 | 2 | 3 | 4 | 5;
  69: 0;
  /** 居所 ID */
  51: string;
  63: 100;
  58: 2;
  62: Record<
    string,
    {
      /** 亲密度 */
      intimacy: number;
    }
  >;
  /**
   * 1 + 性别-1 + 00 + 门派
   */
  46: number;
  /** 疑似父母的 GID */
  53?: string;
  /** mag_shape */
  30: number;
  /** life_shape */
  26: number;
  /** speed_shape */
  28: number;
  /** 悟性 1：呆萌 2：平凡 3：机灵 4：聪颖 5：神童 */
  24: 1 | 2 | 3 | 4 | 5;
  /** 性格 1：活泼 2：乖巧 3：安静 */
  25: 1 | 2 | 3;
  /** phy_shape */
  29: number;
  /** mana_shape */
  27: number;
  /** 娃娃 ID */
  12: string;
  8: 4;
  // 类似开服时间，先写死 不用管
  11: 1724421983;
  /** 成长金库 */
  5: number;
  /** 角色 ID */
  7: string[];
  /** 娃娃名称 */
  1: string;
  /** 性别 1 男 2 女 */
  6: 1 | 2;
}

/**
 * child_data content
 */
export class ChildDataContent extends BaseContent<ChildDataContentParse> {
  constructor(content: string) {
    super(content);
  }

  /**
   * 获取娃娃信息
   * @returns
   */
  getChildInfo(): AddChildDataSchema {
    const data = this.currentData;

    const parentRoleGid = data[68] || data[53] || 'PLACEHOLDER';

    return {
      speedShape: data[91]?.speed_shape ?? 0,
      manaShape: data[91]?.mana_shape ?? 0,
      lifeShape: data[91]?.life_shape ?? 0,
      magShape: data[91]?.mag_shape ?? 0,
      phyShape: data[91]?.phy_shape ?? 0,
      /** 是否飞升 */
      ascension: data[87],
      /** 玩具 */
      toys: data[75]?.map((toy) => ({ toyName: toy[0], toyValue: toy[1] })),
      parentRoleGid: parentRoleGid,
      xinfacanjuan: data[74],
      daofacanjuan: data[73],
      clazz: data[65],
      houseId: data[51],
      intimacy: data[62][parentRoleGid]?.intimacy || 0,
      comprehension: data[24],
      personality: data[25],
      childId: data[12],
      expool: data[5],
      childName: data[1],
      gender: data[6],
    };
  }

  /**
   * 创建一个新的娃娃对象
   * @param data
   * @returns
   */
  static genNewChildDataContent(data: AddChildDataSchema) {
    const isMag = data.magShape > data.phyShape;

    const contentParse: ChildDataContentParse = {
      102: '小娃娃',
      101: '小娃娃',
      86: {
        speed_shape: Math.floor(data.speedShape * 0.6),
        mana_shape: Math.floor(data.manaShape * (isMag ? 1.2 : 0.6)),
        life_shape: Math.floor(data.lifeShape),
        mag_shape: Math.floor(data.magShape),
        phy_shape: Math.floor(data.phyShape),
      },
      87: data.ascension,
      75: data.toys?.map((toy) => [toy.toyName, toy.toyValue]),
      91: {
        speed_shape: data.speedShape,
        mana_shape: data.manaShape,
        life_shape: data.lifeShape,
        mag_shape: data.magShape,
        phy_shape: data.phyShape,
      },
      68: data.parentRoleGid,
      74: data.xinfacanjuan,
      73: data.daofacanjuan,
      65: data.clazz,
      69: 0,
      51: data.houseId,
      63: 100,
      58: 2,
      62: {
        [data.parentRoleGid]: {
          intimacy: data.intimacy,
        },
      },
      46: Number(`1${data.gender - 1}00${data.clazz}`),
      30: data.magShape,
      26: data.lifeShape,
      28: data.speedShape,
      24: data.comprehension,
      25: data.personality,
      29: data.phyShape,
      27: data.magShape,
      12: data.childId,
      8: 4,
      11: 1724421983,
      5: data.expool,
      7: [data.parentRoleGid],
      1: data.childName,
      6: data.gender,
    };

    return BaseContent.stringify(contentParse);
  }
}
