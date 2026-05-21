import { EditRoleInfoPayload } from '@wdt/schema';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { BaseContent } from './base';

type CharMission = Record<
  string,
  {
    /** 字符串类型的数字 */
    state: string;
    class: string;
    name: string;
  }
>;

interface UserDataContentParse {
  /** 金钱数量 */
  4: number;
  /** 等级 */
  9: number;
  /** 性别 */
  56: 1 | 2;
  /** 门派 */
  19: 1 | 2 | 3 | 4 | 5;
  /** 角色名字 */
  40: string;
  /** 等级 */
  44: number;
  /** 等级 */
  45: number;
  34: CharMission;
  /** 道行 */
  49: number;
  /** 渠道账号 110001ceshi002 */
  53: string;
  /** 银元宝数量 */
  97: number;
  /** 剩余相性点 */
  99: number;
  /** 等级相关 */
  77: number;
  /** GID */
  95: string;
  /** 日常任务完成次数 */
  159: Record<string, number>;
  /** 已分配的属性点 */
  220: {
    dex: number;
    con: number;
    total: number;
    str: number;
    wiz: number;
  };
  /** 等级相关 */
  255: number;
  /** 已分配的相性点 */
  261: {
    wood: number;
    earth: number;
    total: number;
    water: number;
    fire: number;
    metal: number;
  };
  /** 代金券数量 */
  279: number;
  /** 积分信息 */
  363: {
    left_amount: number;
    /** 积分值 */
    score: number;
    deadline: number;
    last_time: number;
    /** 总积分值 */
    total_score: number;
    used_quota: unknown;
  };
  /** 飞升信息 */
  340: {
    max_polar_extra: 20;
    attrib_point: 34;
    /** 类型 1：元婴 2：血婴 3: 仙 4：魔     */
    type: 1 | 2 | 3 | 4;
    /** 元婴等级 */
    level: number;
    exp_to_next_level: 0;
    state: 0;
    exp: -1;
    total: 16;
    level_up_time: 1709137182;
  };
  /** 娃娃 ID 列表 */
  551?: string[];
  /** 房子相关 */
  557?: {
    ti: number;
    new_owner_gids: string[];
    new_house_id: string;
  };
  /** 房子相关 */
  365?: {
    repair_ver: 0;
    house_class: 1;
    type: 3;
    owner_index: 0;
    last_low_cleanliness_mail_ti: number;
    id: string;
  };
}

/**
 * user_data content
 */
export class UserDataContent extends BaseContent<UserDataContentParse> {
  constructor(content: string) {
    super(content);
  }

  /**
   * 角色信息
   */
  get roleInfo() {
    const mission = this.currentData['34'] || {};

    const missions = Object.entries(mission).map(([key, value]) => ({
      titleId: key,
      class: value.class,
      name: value.name,
      state: value.state,
    }));

    return {
      level: this.currentData['45'],
      gender: this.currentData['56'],
      clazz: this.currentData['19'],
      ability: this.currentData['49'],
      consumptions: this.currentData['363']?.score,
      riseType: this.currentData['340']?.type,
      yuanBabyLevel: this.currentData['340']?.level,
      silverCoin: this.currentData['97'] || 0,
      cash: this.currentData['4'] || 0,
      coupon: this.currentData['279'] || 0,
      missions,
      dailyMission: this.currentData['159'] || {},
    };
  }

  /**
   * 修改角色信息
   * @param patch
   */
  patchRoleInfo(patch: EditRoleInfoPayload) {
    EditRoleInfoPayload.parse(patch);
    const data = this.currentData;

    this.setData(
      produce(data, (draft) => {
        // 修改等级
        if (patch.level !== undefined && patch.level !== draft['9']) {
          draft['9'] = patch.level;
          draft['44'] = 4 * (patch.level - 1);
          draft['45'] = patch.level;
          draft['77'] = patch.level;
          draft['99'] =
            patch.level > 61 ? patch.level - 61 + 30 : (patch.level - 1) / 2;
          draft['220'] = { dex: 0, con: 0, total: 0, str: 0, wiz: 0 };
          draft['255'] = patch.level;
          draft['261'] = {
            wood: 0,
            earth: 0,
            total: 0,
            water: 0,
            fire: 0,
            metal: 0,
          };
        }

        // 道行
        if (patch.ability !== undefined) {
          draft['49'] = patch.ability;
        }

        // 修改性别
        if (patch.gender !== undefined) {
          draft['56'] = patch.gender;
        }

        // 修改门派
        if (patch.clazz !== undefined) {
          draft['19'] = patch.clazz;
        }

        // 修改飞升类型
        if (patch.riseType !== undefined && draft['340']) {
          draft['340'].type = patch.riseType;
        }

        // 修改元婴等级
        if (patch.yuanBabyLevel !== undefined && draft['340']) {
          draft['340'].level = patch.yuanBabyLevel;
        }

        // 修改消费积分
        if (patch.consumptions !== undefined && draft['363']) {
          draft['363'].score = patch.consumptions;
          draft['363'].total_score = patch.consumptions;
        }

        // 修改银元宝数量
        if (patch.silverCoin !== undefined) {
          draft['97'] = patch.silverCoin;
        }

        // 修改金钱数量
        if (patch.cash !== undefined) {
          draft['4'] = patch.cash;
        }

        // 修改代金券数量
        if (patch.coupon !== undefined) {
          draft['279'] = patch.coupon;
        }
      })
    );
  }

  /**
   * 修改消费积分
   * @param points
   */
  setConsumptionPoints(points: number) {
    const data = this.currentData;

    this.setData(
      produce(data, (draft) => {
        draft['363'].score = points;
        draft['363'].total_score = points;
      })
    );
  }

  /**
   * 是否有居所
   */
  get houseId() {
    return this.currentData[365]?.id;
  }

  get channelAccount() {
    return this.currentData[53];
  }

  get roleName() {
    return this.currentData[40];
  }

  /**
   * 添加娃娃 id
   * @param id
   */
  addChildId(id: string) {
    const data = this.currentData;

    this.setData(
      produce(data, (draft) => {
        if (!draft[551]) {
          draft[551] = [];
        }

        draft[551].push(id);
      })
    );
  }

  deleteChildId(id: string) {
    const data = this.currentData;

    this.setData(
      produce(data, (draft) => {
        if (!draft[551]) {
          return;
        }
        draft[551] = draft[551].filter((i) => i !== id);
      })
    );
  }

  /**
   * 添加新居所信息 （当没有居所时调用）
   * @param data
   */
  addNewHouseInfo(data: { houseId: string }) {
    const currentData = this.currentData;
    const time = dayjs().unix();
    if (currentData[365]) {
      return;
    }

    this.setData(
      produce(currentData, (draft) => {
        draft[557] = {
          ti: time,
          new_owner_gids: [currentData[95]],
          new_house_id: data.houseId,
        };
        draft[365] = {
          repair_ver: 0,
          house_class: 1,
          type: 3,
          owner_index: 0,
          last_low_cleanliness_mail_ti: time,
          id: data.houseId,
        };
      })
    );
  }

  /**
   * 跳过任务
   */
  jumpMission(titleId: string, state: string) {
    const currentData = this.currentData;
    if (!currentData[34]) {
      return;
    }

    this.setData(
      produce(currentData, (draft) => {
        if (!draft[34][titleId]) {
          return;
        }

        draft[34][titleId].state = state;
      })
    );
  }

  /**
   * 重置日常任务
   * @param titleId 任务 id
   */
  resetDailyMission({ titleId }: { titleId: string }) {
    this.setData(
      produce(this.currentData, (draft) => {
        if (titleId !== '*') {
          draft[159][titleId] = 0;
        } else {
          Object.keys(draft[159]).forEach((key) => {
            draft[159][key] = 0;
          });
        }
      })
    );
  }
}
