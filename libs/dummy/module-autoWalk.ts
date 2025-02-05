import type { DummyClient } from './client';
import { CONSTANT } from './constant';
import type { MapNpcInfo} from './mgr';
import { mgr } from './mgr';
import type { MessageData, SendEvent } from './pack';
import { HEAD } from './pack';
import type { DummyLogger } from './types';

// const AUTO_WALK_MAGIC_KEY = 'auto_walk'; // 自动寻路标记
// const AUTO_WALK_END_MAGIC_KEY = 'auto_walk_end'; // 自动寻路结束标记
const AUTO_WALK_ACTION_TALK = '$0'; // 自动对话
const AUTO_WALK_ACTION_RAND = '$1'; // 随机走动
const AUTO_WALK_ACTION_STOP = '$2'; // 停下
// const RANDOM_WALK_MAGIC_KEY = 'random_walk'; // 巡逻寻路标记
// const AUTO_WALK_ACTION_TALK_SCOPE_MIN = 2; // 自动对话的最小范围
const AUTO_WALK_ACTION_TALK_SCOPE_MAX = 6; // 自动对话的最大范围

interface Dest {
  action: string;
  area: string;
  autoClickKeys: string[];
  effectIndex: string;
  homeInfo: string;
  map: string;
  npc: string;
  tipCmd: string;
  tipText: string;
  msgIndex: string;
  x: number;
  y: number;
  is_walking?: boolean;
  hasNext?: string;
  rawX: number;
  rawY: number;
}

/** 自动寻路 */
export class AutoWalkModule {
  randomWalking = false;

  hasNext: string | null = null;

  autoWalk: Dest | null = null;

  logger?: DummyLogger;

  autoClickKeys: string[] = [];

  constructor(private parent: DummyClient) {
    this.logger = parent.dummyAppContext.logger;
  }

  // 是否可以自动寻路
  checkCanAutoWalk() {
    const { me } = this.parent.modules;
    if (me.inCombat) return false;
    return true;
  }

  //  获取地图 地点
  getMapInfo(
    position: string,
    dest: {
      map: string;
      x?: number;
      y?: number;
    },
  ) {
    const { me } = this.parent.modules;

    const tempObj = /(.*)\((\d+),\s*(\d+)\)/g.exec(position);

    if (tempObj && tempObj[1].length > 0) {
      dest.map = tempObj[1];
      dest.x = parseInt(tempObj[2]);
      dest.y = parseInt(tempObj[3]);
    } else {
      dest.map = position;
      if (position == me.getCurrentMapName()) {
        dest.x = me.data.x;
        dest.y = me.data.y;
      }
    }
  }

  // 获取符合条件的路径
  getMapDest(destStr: string) {
    const { me } = this.parent.modules;

    const dest = {} as Dest;
    let strList;
    let tempStr = null;
    let tempObj = null;
    let i;

    if ((tempStr = mgr.regularMatch(destStr, '#P(.+)#P'))) {
      // #P#P 格式
      strList = tempStr.split('|'); // |先分割出的队列

      dest.npc = strList[0]; // npc 名字
      dest.action = AUTO_WALK_ACTION_TALK;

      if ((tempObj = mgr.getNpcByName(strList[0], 0))) {
        dest.map = tempObj.mapName;
      }

      for (i = 1; i < strList.length; ++i) {
        tempObj = /\$\d+/g.exec(strList[i]);

        if (tempObj instanceof Object && tempObj.index == 0) {
          dest.action = strList[i];
        } else if (
          (tempObj = /^(\d+)线$/g.exec(strList[i])) &&
          tempObj?.index == 0
        ) {
          dest.area = strList[i];
        } else if ((tempStr = mgr.regularMatch(strList[i], 'M=(.+)'))) {
          const keys = tempStr.split('&');
          dest.autoClickKeys = keys;
          dest.msgIndex = tempStr;
        } else if ((tempStr = mgr.regularMatch(strList[i], 'E=(.+)'))) {
          const keys = tempStr.split('&');
          dest.autoClickKeys = keys;
          dest.effectIndex = keys[keys.length - 1];
        } else if ((tempStr = mgr.regularMatch(strList[i], 'H=(.+)'))) {
          dest.homeInfo = tempStr;
        } else if ((tempStr = mgr.regularMatch(strList[i], 'Tip=(.+)'))) {
          dest.tipText = tempStr;
        } else if ((tempStr = mgr.regularMatch(strList[i], 'Tip_ex=(.+)'))) {
          dest.tipCmd = tempStr;
        } else if ((tempObj = /(.*)::(.*)/g.exec(strList[i]))) {
          dest.npc = tempObj[2];
          this.getMapInfo(tempObj[1], dest);
        } else {
          this.getMapInfo(strList[i], dest);
          if ((dest.x && dest.y) || mgr.getMapByName(strList[i])) {
            // 地图
            dest.npc = strList[0];
          } else if ((tempObj = mgr.getNpcByName(strList[i], me.data.map_id))) {
            dest.npc = strList[i];
            dest.map = tempObj.mapName;
            dest.x = tempObj.x;
            dest.y = tempObj.y;
          }
        }
      }
    } else if ((tempStr = mgr.regularMatch(destStr, '#Z(.+)#Z'))) {
      strList = tempStr.split('|'); // |先分割出的队列

      dest.action = AUTO_WALK_ACTION_STOP;

      this.getMapInfo(strList[0], dest);

      for (i = 1; i < strList.length; ++i) {
        tempObj = /\$\d+/g.exec(strList[i]);
        if (tempObj instanceof Object && tempObj.index == 0) {
          dest.action = strList[i];
        } else if (
          (tempObj = /^(\d+)线$/g.exec(strList[i])) &&
          tempObj.index == 0
        ) {
          dest.area = strList[i];
        } else if ((tempStr = mgr.regularMatch(strList[i], 'M=(.+)'))) {
          const keys = tempStr.split('&');
          dest.autoClickKeys = keys;
          dest.msgIndex = tempStr;
        } else if ((tempStr = mgr.regularMatch(strList[i], 'E=(.+)'))) {
          const keys = tempStr.split('&');
          dest.autoClickKeys = keys;
          dest.effectIndex = keys[keys.length - 1];
        } else if ((tempStr = mgr.regularMatch(strList[i], 'H=(.+)'))) {
          dest.homeInfo = tempStr;
        } else if ((tempStr = mgr.regularMatch(strList[i], 'Tip=(.+)'))) {
          dest.tipText = tempStr;
        } else if ((tempStr = mgr.regularMatch(strList[i], 'Tip_ex=(.+)'))) {
          dest.tipCmd = tempStr;
        } else if ((tempObj = /(.*)::(.*)/g.exec(strList[i]))) {
          dest.npc = tempObj[2];

          if (tempObj[1].length > 0) {
            this.getMapInfo(tempObj[1], dest);
          } else if ((tempObj = mgr.getNpcByName(dest.npc, me.data.map_id))) {
            dest.map = tempObj.mapName;
            dest.x = tempObj.x;
            dest.y = tempObj.y;
          }
        } else {
          this.getMapInfo(strList[i], dest);
        }
      }
    }

    return dest;
  }

  // 获取寻路信息
  getDest(str: string) {
    const { me } = this.parent.modules;

    let tempStr: string | undefined = str;
    let dest = {} as Dest;

    if (!tempStr) return null;

    // 目的地队列
    tempStr = mgr.regularMatch(tempStr, '.*(#[PZ].+#[PZ]).*');
    if (!tempStr) return null;

    const destList = tempStr.split('@');

    if (destList.length > 1) {
      // "#Z揽仙454|揽仙镇(35,105)::多闻道人|$0@P多闻道人126|揽仙镇(35,105)::多闻道人|$0|M=离开#Z"
      // @后面P或者Z表示 后面是#P或#Z(把#P#补全)
      destList[0] = destList[0] + destList[0].substr(0, 2);
      destList[1] = '#' + destList[1].slice(0, -2);
      destList[1] = destList[1] + destList[1].slice(0, 2);
      dest = this.getMapDest(destList[0]);

      if (dest.map != me.getCurrentMapName()) {
        dest = this.getMapDest(destList[1]);
        dest.hasNext = str;
      }
    } else {
      dest = this.getMapDest(destList[0]);
    }

    if (Object.keys(dest).length == 0) return null;

    return dest;
  }

  // 随机移动
  randomWalk(mapId: number, x: number, y: number) {
    const { me } = this.parent.modules;

    if (!this.randomWalking) return;

    if (me.inCombat) return;

    me.moveToAround(8);

    setTimeout(() => {
      this.randomWalk(mapId, x, y);
    }, 3000);
  }

  // 自动寻路到某个npc或地图坐标
  // 注：自动寻路家具的目的地坐标不是放置家具的位置而是家具脚底基准点对应地图的位置
  beginAutoWalk(dest: Dest | null | undefined) {
    const { me } = this.parent.modules;

    if (!(dest instanceof Object))
      // 不是一个对象
      return;

    if (!this.checkCanAutoWalk())
      // 当前不允许寻路
      return;

    // 重置下一段寻路
    this.hasNext = null;

    if (dest.map != null && dest.map != me.getCurrentMapName()) {
      const tempObj = mgr.getMapByName(dest.map);
      if (tempObj) {
        // 尝试发送飞行指令
        me.enterMap(Number(tempObj.mapId));

        // 发送飞行消息成功，保存寻路信息
        this.autoWalk = dest;
        this.randomWalking = false;
      }

      return;
    }

    if (dest.npc != null) {
      let npc: MapNpcInfo | undefined = undefined;

      if (dest.x && dest.y) {
        npc = {
          x: dest.x,
          y: dest.y,
          name: dest.npc,
        } as MapNpcInfo;
      } else {
        npc = mgr.getNpcByName(dest.npc, me.data.map_id);
      }

      if (npc) {
        // 存在 NPC 信息
        const dis = me.distance(me.data.x, me.data.y, npc.x, npc.y);

        if (Math.floor(dis) <= AUTO_WALK_ACTION_TALK_SCOPE_MAX) {
          me.setEndPos(me.data.x, me.data.y);
          this.autoWalk = dest;
          this.autoWalk.is_walking = true;
          this.randomWalking = false;
          dest.rawX = npc.x;
          dest.rawY = npc.y;
          this.doAutoWalkEnd(true);
          return;
        }

        // 寻路到npc
        dest.rawX = npc.x;
        dest.rawY = npc.y;
        dest.x = npc.x;
        dest.y = npc.y;
      }
    }

    this.logger?.trace(
      '[beginAutoWalk]setEndPos x:' + dest.x + ', y:' + dest.y,
    );

    if (dest.x && dest.y) {
      // 设置寻路终点
      me.setEndPos(dest.x, dest.y);
    }

    // 保存自动寻路信息，设置正在自动寻路
    this.autoWalk = dest;
    this.autoWalk.is_walking = true;
    this.randomWalking = false;
    if (
      dest.x !== undefined &&
      dest.y !== undefined &&
      me.data.x == dest.x &&
      me.data.y == dest.y
    ) {
      // 如果当前位置为寻路位置
      if (dest.action == AUTO_WALK_ACTION_RAND) {
        this.randomWalking = true;
        this.randomWalk(me.data.map_id, dest.x, dest.y);
        return;
      }

      // 如果寻路的点与当前位置一致则随机一步再回来，让服务器继续出发剧情
      me.randomSomePosAndBack();

      // 处理寻路完成后事件
      this.doAutoWalkEnd(true);

      this.endAutoWalk();

      return;
    }
  }

  // 检查过图自动寻路
  enterRoomContinueAutoWalk() {
    // 检查是否有自动寻路
    if (this.autoWalk) {
      setTimeout(this.continueAutoWalk.bind(this), 1000);
    }
  }

  // 是否已经到达目的地
  isAutoWalkArrived() {
    if (!this.autoWalk) return false;

    const { me } = this.parent.modules;

    return this.autoWalk.x == me.data.x && this.autoWalk.y == me.data.y;
  }

  // 移动消息
  onMoved() {
    if (this.isAutoWalkArrived()) {
      // 处理寻路完成后事件
      this.doAutoWalkEnd(true);

      this.endAutoWalk();
    }
  }

  // 继续自动寻路直到寻路结束
  continueAutoWalk() {
    const { me } = this.parent.modules;

    if (!me.teamData) return;

    const member = me.teamData[me.data.id];
    if (member && member.index != 0) {
      // 队员不需要寻路
      return;
    }

    this.beginAutoWalk(this.autoWalk);
  }

  // 寻路结束的回调
  doAutoWalkEnd(_noShow: boolean) {
    if (!this.autoWalk) return;

    const { me } = this.parent.modules;
    if (this.autoWalk.hasNext) {
      // 需要继续下一段寻路
      this.hasNext = this.autoWalk.hasNext;
    }

    if (this.autoWalk.action == AUTO_WALK_ACTION_TALK) {
      const npc = this.autoWalk.npc;
      if (this.autoWalk.autoClickKeys) {
        this.autoClickKeys = this.autoWalk.autoClickKeys;
      }

      this.talkToNpc(npc, this.autoWalk.rawX, this.autoWalk.rawY);
    } else if (this.autoWalk.action == AUTO_WALK_ACTION_RAND) {
      this.randomWalking = true;
      this.randomWalk(me.data.map_id, this.autoWalk.x, this.autoWalk.y);
    }
  }

  // 发送消息
  sendCmd<K extends keyof SendEvent>(type: K, payload: SendEvent[K][0]) {
    const connection = this.parent.connection;
    if (!connection.getConnectGS()) return;

    connection.send(type, payload);
  }

  // 与 NPC 对话
  talkToNpc(name: string, posx: number, posy: number) {
    if (name == null) return false;

    const { me } = this.parent.modules;

    for (const id in me.appearData) {
      const data = me.appearData[id];

      if (data.name == name && data.x == posx && data.y == posy) {
        me.talkNpcId = Number(id);

        if (data.type == CONSTANT.OBJECT_TYPE.GATHER) {
          this.sendCmd(HEAD.CMD_GATHER_UP, { id: Number(id), para: 0 });
        } else {
          this.sendCmd(HEAD.CMD_OPEN_MENU, { id: Number(id), type: 0 });
        }

        break;
      }
    }
  }

  // npc 对话
  onMenuList(id: number, menuList: Record<string, string>) {
    const arr = Object.keys(menuList);

    if (arr.length == 0) return false;

    if (!this.autoClickKeys) {
      return false;
    }

    const { me } = this.parent.modules;

    this.autoClickKeys.forEach((key) => {
      if (!key) return;

      const list = key.split('::');

      if (menuList[list[0]]) {
        // 移除该项
        //   this.autoClickKeys[i] = null;

        // 发送消息给服务器
        me.selectMenuItem({
          id: id,
          menu_item: menuList[list[0]],
          para: '',
        });
        return true;
      }
    });

    this.autoClickKeys = [];
    return false;
  }

  // 结束自动寻路
  endAutoWalk() {
    this.autoWalk = null;
  }
}
