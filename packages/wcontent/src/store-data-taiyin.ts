import { SendTaiyinItem } from '@wdt/schema';
import { genRandomId } from '@wdt/wd-utils';
import { produce } from 'immer';
import { BaseContent } from './base';

interface UserCarryDataContentParseItem {
  '47': 1;
  '55': '金色' | '粉色' | '蓝色';
  '226': 0;
  '232': number;
  '233': string;
  '240': 8;
  '373': 2138;
  /** 属性 */
  '229': Record<number, number>;
  '231': Record<number, number>;
  '234': Record<number, number>;
}

interface UserCarryDataContentParse {
  [k: string]: ['太阴之气', UserCarryDataContentParseItem];
}

/**
 * store_data whjp content
 */
export class StoreDataTaiyinContent extends BaseContent<UserCarryDataContentParse> {
  constructor(content: string) {
    super(content);
  }

  /**
   * 判断可用的包裹位置
   * @returns
   */
  private getBaggageEmptyPostion() {
    const carry = this.currentData;
    const keys = Object.keys(carry).map((i) => parseInt(i));

    const base = 5400;

    const min = base + 1;
    const max = base + 100;

    // 生成 min 到 max 的所有整数
    const allBaggagePositions = Array.from(
      { length: max - min + 1 },
      (_, i) => i + min
    );

    const missingPositions = allBaggagePositions.filter(
      (num) => !keys.includes(num)
    );

    return missingPositions;
  }

  /**
   * 添加太阴之气
   * @param taiyin
   * @param position
   */
  public addTaiyinItem(taiyin: SendTaiyinItem, position: number) {
    const data = this.currentData;

    const { color, attributes } = taiyin;

    this.setData(
      produce(data, (darft) => {
        darft[position] = [
          '太阴之气',
          {
            '47': 1,
            '55': color,
            '226': 0,
            '232': position,
            '233': `:${genRandomId()}:`,
            '240': 8,
            '373': 2138,
            '229': {
              [attributes[0]!.attribute]: attributes[0]!.value,
            },
            '231': {
              [attributes[1]!.attribute]: attributes[1]!.value,
            },
            '234': {
              [attributes[2]!.attribute]: attributes[2]!.value,
            },
          },
        ];
      })
    );
  }

  /**
   * 批量添加太阴之气
   * @param equip
   */
  public addTaiyinBatch(equip: SendTaiyinItem[]) {
    const emptyPositions = this.getBaggageEmptyPostion();

    if (emptyPositions.length < equip.length) {
      throw new Error('仓库位置不足, 请清理后再操作');
    }

    equip.forEach((item, index) => {
      this.addTaiyinItem(item, emptyPositions[index]!);
    });
  }
}
