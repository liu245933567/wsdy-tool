import type { MapDetail, MapNpc } from './types';
import { MAP_INFO } from './map-info';

export type MapNpcInfo = MapNpc & {
  mapId: number;
  mapName: string;
};

class MapUtils {
  /** 以地图名字为 key 的地图数据 */
  mapInfoEx: Record<string, MapDetail & { mapId: number }> = {};
  /** npc */
  npcInfo: Record<string, MapNpcInfo> = {};
  /** 地图中的 npc */
  npcInfoEx: Record<string, Record<string, MapNpcInfo>> = {};

  constructor() {
    this.init();
  }

  private init() {
    for (const mapId in MAP_INFO) {
      const currentMap = MAP_INFO[mapId];

      if (!(currentMap.npc instanceof Object)) continue;

      if (!(this.npcInfoEx[mapId] instanceof Object)) {
        this.mapInfoEx[currentMap.map_name] = Object.assign(
          { mapId: Number(mapId) },
          currentMap,
        );
      } else {
        console.log(currentMap.map_name);
      }

      if (!(this.npcInfoEx[mapId] instanceof Object)) {
        this.npcInfoEx[mapId] = {};
      }

      for (const id in currentMap.npc) {
        const val = currentMap.npc[id];
        if (!(val instanceof Object)) continue;

        const temp = Object.assign(
          {
            mapId: Number(mapId),
            mapName: currentMap.map_name,
            x: val.x,
            y: val.y,
            name: val.name,
            alias: val.alias,
          },
          val,
        );

        if (typeof val.alias === 'string') {
          this.npcInfoEx[mapId][val.alias] = temp;
        } else {
          this.npcInfoEx[mapId][val.name] = temp;
        }

        if (this.npcInfo[val.name] instanceof Object) {
          // 已经有了
          continue;
        }

        this.npcInfo[val.name] = temp;
      }
    }
  }

  // 正则表达式
  regularMatch(str: string, regular: string) {
    const val = str.match(regular);

    if (val instanceof Array) return val[1];

    return;
  }

  /** 查找地图信息 */
  getMapByName(name: string) {
    return this.mapInfoEx[name];
  }

  /** 查找 npc 信息 */
  getNpcByName(name: string, mapId: number) {
    // 优先匹配mapInfo中配置的 name
    if (this.npcInfo[name] instanceof Object) return this.npcInfo[name];

    // 当前地图有此 NPC
    if (
      this.npcInfoEx[mapId] instanceof Object &&
      this.npcInfoEx[mapId][name] instanceof Object
    ) {
      return this.npcInfoEx[mapId][name];
    }

    for (const mapId in this.npcInfoEx) {
      if (
        this.npcInfoEx[mapId] instanceof Object &&
        this.npcInfoEx[mapId][name] instanceof Object
      ) {
        return this.npcInfoEx[mapId][name];
      }
    }
  }

  /** 解析 NPC 菜单内容 */
  parseMenu(content: string) {
    // const list = content.split('][');
    const ret: Record<string, string> = {};
    let pos1 = -1;
    let pos2 = -1;
    let pos3 = -1;
    let str = '';

    pos1 = -1;
    while (true) {
      pos1 = content.indexOf('[', pos1 + 1);
      if (pos1 < 0) break;

      do {
        pos2 = content.indexOf('[', pos1 + 1);
        pos3 = content.indexOf(']', pos1 + 1);
        if (pos2 > 0 && pos2 < pos3) {
          pos1 = pos2;
        } else {
          if (pos3 > pos1) str = content.slice(pos1 + 1, pos3);
          else str = content.slice(pos1 + 1);

          const arr = str.split('/');
          if (arr.length > 1) {
            ret[arr[0]] = arr[1];
          } else {
            ret[arr[0]] = arr[0];
          }

          break;
        }
        // eslint-disable-next-line no-constant-condition
      } while (true);
    }

    return ret;
  }
}

export const mgr = new MapUtils();
