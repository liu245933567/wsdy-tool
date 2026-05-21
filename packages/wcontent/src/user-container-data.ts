import {
  EditPetInfoApiReq,
  PetInfoPayloadSchema,
  UnifiedWuxueConditionSchema,
} from '@wdt/schema';
import { produce } from 'immer';
import { BaseContent } from './base';

interface PetContentObject {
  attrib: {
    /** 物攻 */
    5: number;
    /** 固定 15000 */
    8: 15000;
    /** 等级 */
    9: number;
    /** 等级 */
    11: number;
    /** 等级 */
    12: number;
    /** 等级 */
    15: number;
    /** 已分配抗性点 */
    26?: {
      /** 抗金 */
      20: number;
      /** 抗木 */
      6: number;
      /** 抗水 */
      38: number;
      /** 抗火 */
      43: number;
      /** 抗土 */
      1: number;
      /** 抗遗忘 */
      10: number;
      /** 抗中毒 */
      13: number;
      /** 抗冰冻 */
      46: number;
      /** 抗昏睡 */
      32: number;
      /** 抗混乱 */
      29: number;
      /** 已分配抗性点 */
      95: number;
    };
    /** 抗金 */
    20?: number;
    /** 抗木 */
    6?: number;
    /** 抗水 */
    38?: number;
    /** 抗火 */
    43?: number;
    /** 抗土 */
    1?: number;
    /** 抗遗忘 */
    10?: number;
    /** 抗中毒 */
    13?: number;
    /** 抗冰冻 */
    46?: number;
    /** 抗昏睡 */
    32?: number;
    /** 抗混乱 */
    29?: number;
    /** 法攻成长 */
    31: number;
    /** 未分配抗性点 */
    34?: number;
    /** 类型 2宝宝纪念其他 3变异 4神兽 6鬼族 7鬼将 8鬼宠 */
    35: 2 | 3 | 4 | 6 | 7 | 8;
    /** 未分配属性点 等级 * 4 */
    42: number;
    /** 等级 **** 主要属性 */
    44: number;
    /** 血量成长 */
    47: number;
    /** 速度成长 */
    52: number;
    /** 法力成长 */
    53: number;
    /** 固定 100 */
    54: 100;
    56: 32768;
    /** 亲密度 */
    70: number;
    /** 开点化，可无 */
    74?: 2;
    /** 武学 */
    79: number;
    /** 点化数据，可无 */
    81?: {
      2: 30; // 固定30
      3: 30; // 固定30
      36: 30; // 固定30
      37: 30; // 固定30
      140: 30; // 固定30
      141: 30; // 固定30
    };
    /**  强化等级 * 7，可无 */
    84?: number;
    /** 强化等级，可无 */
    92?: number;
    /** 已分配属性点 */
    94?: {
      /** 体质 */
      9: 0;
      /** 力量 */
      11: 0;
      /** 灵力 */
      12: 0;
      /** 敏捷 */
      15: 0;
      /** 已分配属性点 */
      95: 0;
    };
    /** 幻化血量 */
    109?: number;
    /** 幻化法力 */
    110?: number;
    /** 幻化速度 */
    111?: number;
    /** 幻化物攻 */
    112?: number;
    /** 幻化法攻 */
    113?: number;
    /** 御灵能力阶位等级 */
    115?: number;
    /** 飞升，可无 */
    137?: 1;
    /** 坐骑类型，1精怪 2御灵 */
    168?: 1 | 2;
    /** 羽化别化(鬼宠没有羽化), 可无 */
    188?: 2;
    /**  羽化数据，可无 */
    189?: unknown;

    /** 武学 修改这个属性不好使 */
    // 204: number
  };
  skills?: Record<string, number>;
}

interface UserContainerDataContentParse {
  pets: {
    [k: string]: [string, PetContentObject];
  };
  guards: {
    [k: string]: [string, object];
  };
}

const YVHUA = {
  2: {
    37: 20000,
    36: 30000,
    140: 20000,
    141: 20000,
    2: 50000,
  },
  3: {
    37: 25000,
    36: 40000,
    140: 50000,
    141: 40000,
    2: 60000,
  },
  4: {
    37: 40000,
    36: 45000,
    140: 70000,
    141: 50000,
    2: 80000,
  },
  6: undefined,
  7: undefined,
  8: undefined,
} as const;

/**
 * user_container_data content
 */
export class UserContainerDataContent extends BaseContent<UserContainerDataContentParse> {
  constructor(content: string) {
    super(content);
  }

  /** 获取宠物列表 */
  public getPetList() {
    const pets = this.currentData.pets;
    return Object.keys(pets).map((k) => {
      const [name, data] = pets[k]!;

      let category: PetInfoPayloadSchema['category'] = data.attrib[35];

      if (data.attrib[168] === 1) {
        category = 81;
      } else if (data.attrib[168] === 2) {
        category = 82;
      }

      const result: PetInfoPayloadSchema = {
        positionId: parseInt(k),
        level: data.attrib[44],
        species: name.replace(/_[0-9]_[0-9]/g, ''),
        category,
        abilityLevel: data.attrib[115],
        wuxue: data.attrib[79],
        intimacy: data.attrib[70],
        dianhuaed: data.attrib[74] === 2,
        yvhuaed: data.attrib[188] === 2,
        feishenged: data.attrib[137] === 1,
        hpGrowth: data.attrib[47],
        speedGrowth: data.attrib[52],
        mpGrowth: data.attrib[53],
        attackGrowth: data.attrib[5],
        magicAttackGrowth: data.attrib[31],
        hphuanhuaCount: data.attrib[109],
        mphuanhuaCount: data.attrib[110],
        speedhuanhuaCount: data.attrib[111],
        attackhuanhuaCount: data.attrib[112],
        magicAttackhuanhuaCount: data.attrib[113],
        strengthen: data.attrib[92] ? data.attrib[92] : undefined,
        skills: data.skills
          ? Object.entries(data.skills).map(([k, v]) => ({
              skillName: k,
              skillLevel: v,
            }))
          : undefined,
      };

      return result;
    });
  }

  /**
   * 更新宠物信息
   */
  public putPetInfo(ptData: EditPetInfoApiReq) {
    const { payload: pet, positionId } = EditPetInfoApiReq.parse(ptData);

    const data = this.currentData;

    this.setData(
      produce(data, (draft) => {
        if (!draft.pets[positionId]) {
          return;
        }

        const attrib = draft.pets[positionId][1].attrib;

        if (pet.level !== attrib[44]) {
          attrib[9] = pet.level;
          attrib[11] = pet.level;
          attrib[12] = pet.level;
          attrib[15] = pet.level;
          attrib[42] = pet.level * 4;
          attrib[44] = pet.level;
          attrib[94] = {
            9: 0,
            11: 0,
            12: 0,
            15: 0,
            95: 0,
          };
          attrib[34] = pet.level > 60 ? pet.level - 60 + 30 : pet.level / 2;

          attrib[26] = {
            20: 0,
            6: 0,
            38: 0,
            43: 0,
            1: 0,
            10: 0,
            13: 0,
            46: 0,
            32: 0,
            29: 0,
            95: 0,
          };
          attrib[20] = 0;
          attrib[6] = 0;
          attrib[38] = 0;
          attrib[43] = 0;
          attrib[1] = 0;
          attrib[10] = 0;
          attrib[13] = 0;
          attrib[46] = 0;
          attrib[32] = 0;
          attrib[29] = 0;
        }

        attrib[79] = pet.wuxue || 0;
        attrib[70] = pet.intimacy || 0;

        // 点化
        if (pet.dianhuaed && attrib[74] !== 2) {
          attrib[74] = 2;
          attrib[81] = {
            2: 30,
            3: 30,
            36: 30,
            37: 30,
            140: 30,
            141: 30,
          };
        }

        // 羽化
        if (pet.yvhuaed && attrib[188] !== 2 && attrib[35] !== 8) {
          attrib[188] = 2;
          attrib[189] = YVHUA[attrib[35]];
        }

        // 飞升
        if (pet.feishenged && attrib[137] !== 1) {
          attrib[137] = 1;
        }
        attrib[47] = pet.hpGrowth;
        attrib[52] = pet.speedGrowth;
        attrib[53] = pet.mpGrowth;
        attrib[5] = pet.attackGrowth;
        attrib[31] = pet.magicAttackGrowth;

        if (pet.strengthen) {
          attrib[84] = pet.strengthen * 7;
          attrib[92] = pet.strengthen;
        }

        attrib[109] = pet.hphuanhuaCount;
        attrib[110] = pet.mphuanhuaCount;
        attrib[111] = pet.speedhuanhuaCount;
        attrib[112] = pet.attackhuanhuaCount;
        attrib[113] = pet.magicAttackhuanhuaCount;
        attrib[115] = pet.abilityLevel;

        if (pet.skills?.length) {
          draft.pets[positionId][1].skills = pet.skills.reduce<
            Record<string, number>
          >((acc, cur) => {
            acc[cur.skillName] = cur.skillLevel;
            return acc;
          }, {});
        }
      })
    );
  }

  /**
   * 判断可用的包裹位置
   * @returns
   */
  private getEmptyPostion(type: 'pets', base: number, length: number) {
    const carry = this.currentData[type];
    const keys = Object.keys(carry).map((i) => parseInt(i));

    const min = base + 1;
    const max = base + length;

    const allPositions = Array.from(
      { length: max - min + 1 },
      (_, i) => i + min
    );

    const missingPositions = allPositions.filter((num) => !keys.includes(num));

    return missingPositions;
  }

  private addPetItem(pet: PetInfoPayloadSchema, position: number) {
    const data = this.currentData;

    this.setData(
      produce(data, (draft) => {
        let category: PetContentObject['attrib'][35] = 2;
        let jingguaiType: PetContentObject['attrib'][168] = undefined;

        if (pet.category === 81 || pet.category === 82) {
          category = 2;
          jingguaiType = pet.category === 81 ? 1 : 2;
        } else {
          category = pet.category;
        }

        draft.pets[position] = [
          `${pet.species}_0_0`,
          {
            attrib: {
              5: pet.attackGrowth,
              8: 15000,
              9: pet.level,
              11: pet.level,
              12: pet.level,
              15: pet.level,
              31: pet.magicAttackGrowth,
              35: category,
              42: pet.level * 4,
              44: pet.level,
              47: pet.hpGrowth,
              52: pet.speedGrowth,
              53: pet.mpGrowth,
              54: 100,
              56: 32768,
              70: pet.intimacy || 0,
              74: pet.dianhuaed ? 2 : undefined,
              79: pet.wuxue || 0,
              81: pet.dianhuaed
                ? { 2: 30, 3: 30, 36: 30, 37: 30, 140: 30, 141: 30 }
                : undefined,
              84: pet.strengthen ? pet.strengthen * 7 : 0,
              92: pet.strengthen,
              109: pet.hphuanhuaCount,
              110: pet.mphuanhuaCount,
              111: pet.speedhuanhuaCount,
              112: pet.attackhuanhuaCount,
              113: pet.magicAttackhuanhuaCount,
              115: pet.abilityLevel,
              137: pet.feishenged ? 1 : undefined,
              168: jingguaiType,
              188: pet.yvhuaed && pet.category !== 8 ? 2 : undefined,
              189:
                pet.yvhuaed && pet.category !== 8 ? YVHUA[category] : undefined,
            },
            skills:
              pet.skills?.reduce<Record<string, number>>((acc, cur) => {
                acc[cur.skillName] = cur.skillLevel;
                return acc;
              }, {}) || {},
          },
        ];
      })
    );
  }

  /**
   * 批量添加首饰
   * @param jewelries
   */
  public addPetBatch(jewelries: PetInfoPayloadSchema[]) {
    const emptyPositions = this.getEmptyPostion('pets', 0, 8);

    if (emptyPositions.length < jewelries.length) {
      throw new Error('包裹位置不足, 请清理后再操作');
    }

    jewelries.forEach((jewelry, index) => {
      this.addPetItem(jewelry, emptyPositions[index]!);
    });
  }

  /**
   * 删除宠物信息
   */
  deletePetInfo(positionId: number) {
    this.setData(
      produce(this.currentData, (draft) => {
        delete draft.pets[positionId];
      })
    );
  }

  /**
   * 根据条件修改武学
   */
  changeWuxueWithCondition(conditionOption: UnifiedWuxueConditionSchema) {
    const { conditions, force } = conditionOption;

    this.setData(
      produce((data) => {
        for (const [_, pet] of Object.values(data.pets)) {
          const level = pet.attrib[44];
          const wuxue = pet.attrib[79] || 0;

          const condition = conditions.find(
            (v) => v.levelStart <= level && v.levelEnd >= level
          );

          if (!condition) {
            continue;
          }

          if (force) {
            pet.attrib[79] = condition.wuxue;
          } else {
            pet.attrib[79] = Math.max(wuxue, condition.wuxue);
          }
        }
      })
    );
  }
}
