/* eslint-disable @typescript-eslint/no-explicit-any */
import os from 'node:os';

import type { DummyClient } from './client';
import type { MessageData, SendData, SendEvent } from './pack';
import { CONFIG, CONSTANT, GEN_NO } from './constant';
import { MAP_INFO } from './map-info';
import { mgr } from './mgr';
import { ClientModule } from './module';
import { Obstacle } from './obstacle';
import { no } from './pack';

const getMapLength = (map: Record<number, [number, number]>) => {
  let length = 0;
  for (const _key in map) length++;
  return length;
};

const SEND_MOVE_CMD_INTERVAL = 1000;
const MAX_MOVE_STEP = 10;

interface MeModuleGoldStallStat {
  type: string;
  [k: string]: any;
}

interface MeModuleTradingStat {
  sellRole: {
    lastReqOpTime: number;
    [k: string]: any;
  };
  cancelRole: {
    lastReqOpTime: number;
    [k: string]: any;
  };
  buyRole: {
    lastReqOpTime: number;
    [k: string]: any;
  };
}

interface MeModuleData {
  map_id: number;
  polar: number;
  id: number;
  cur_node: number;
  name: string;
  level: number;
  tao: number;
  title: string;
  gender: number;
  map_name: string;
  x: number;
  y: number;
  [key: string]: any;
}

interface MeModuleItem {
  name: string;
  count: number;
  pos: number;
  equip_type?: number;
}

interface MeModuleStallStat {
  type: string;
  [k: string]: any;
}

export class Me extends ClientModule {
  data = {} as MeModuleData;
  /** 出现在视野内的其他对象 */
  appearData: Record<
    string,
    {
      name: string;
      x: number;
      y: number;
      type: number;
    }
  > = {};
  /** 任务数据 */
  taskData: MessageData<no.MSG_TASK_PROMPT> = {};
  /** 队伍数据 */
  teamData: Record<
    number,
    {
      index: number;
    }
  > = {};
  /** 队伍匹配数据 */
  teamMatchData = {} as {
    lastTime: number;
    type: string | number;
    state: number;
  };
  moveCmds: [number, number][] = [];
  inCombat = false;
  autoWalking = false;
  stopWalk = false;
  isRandomWalkCfg = false;
  /** 宠物 */
  pets: Record<number, any> = {};
  /** 道具 */
  items = {} as Record<string, MeModuleItem>;
  /** 玩家的摆摊信息 */
  stallInfo = {} as MessageData<no.MSG_STALL_MINE>;
  /** 摆摊统计信息 */
  stallStat = {} as MeModuleStallStat;
  /** 玩家的金元宝交易信息 */
  goldStallInfo = {} as MessageData<no.MSG_GOLD_STALL_MINE>;
  /** 金元宝交易统计信息 */
  goldStallStat = {} as MeModuleGoldStallStat;
  /** 拍卖统计信息 */
  auctionStat = {} as {
    lastReqOpTime: Record<number, number>;
    [k: string]: any;
  };
  /** 寄售统计信息 */
  tradingStat = {} as MeModuleTradingStat;
  allMailInfo = [] as MessageData<no.MSG_MAILBOX_REFRESH>[0][];

  createTime = os.uptime();

  isInswitchServer = false;

  loginTimer: NodeJS.Timeout | null = null;
  moveCmdTimer: NodeJS.Timeout | null = null;

  autoFight = 0;

  lastX = 0;
  lastY = 0;

  obstacle: Obstacle;

  talkNpcId: number | null = null;

  lastWaitCmdTime = 0;
  securityAnswer = 0;
  securityTimer: NodeJS.Timeout | null = null;

  debugSendAndRecvTimes = 0;
  debugSendAndRecvMaxTimes = 0;
  debugSendAndRecvStart = 0;
  start_ti = 0;

  constructor(parent: DummyClient) {
    super(parent);
    this.obstacle = new Obstacle({
      tmxDir: parent.clusterContext.tmxDir,
    });
    this.setCon();
  }

  destoryClient() {
    if (this.loginTimer) {
      this.clearTimeout(this.loginTimer);
      this.loginTimer = null;
    }
  }

  setCon() {
    const con = this.parent.modules.connection;

    con.regCallback(no.MSG_UPDATE, this.onUpdate.bind(this));
    con.regCallback(no.MSG_ENTER_GAME, this.onEnterGame.bind(this));
    con.regCallback(no.MSG_ENTER_ROOM, this.onEnterRoom.bind(this));
    con.regCallback(no.MSG_MOVED, this.onMoved.bind(this));
    con.regCallback(no.MSG_C_START_COMBAT, this.onStartCombat.bind(this));
    con.regCallback(no.MSG_C_END_COMBAT, this.onEndCombat.bind(this));
    con.regCallback(no.MSG_C_WAIT_COMMAND, this.onWaitCommand.bind(this));
    con.regCallback(no.MSG_UPDATE_PETS, this.onUpdatePets.bind(this));
    con.regCallback(no.MSG_SET_OWNER, this.onSetOwner.bind(this));
    con.regCallback(no.MSG_STALL_MINE, this.onStallMine.bind(this));
    con.regCallback(no.MSG_GOLD_STALL_MINE, this.onGoldStallMine.bind(this));
    con.regCallback(no.MSG_INVENTORY, this.onUpdateInventory.bind(this));
    con.regCallback(
      no.MSG_MARKET_SEARCH_RESULT,
      this.onStallSearchResult.bind(this),
    );
    con.regCallback(
      no.MSG_GOLD_STALL_SEARCH_GOODS,
      this.onGoldStallSearchResult.bind(this),
    );
    con.regCallback(no.MSG_STALL_ITEM_LIST, this.onStallItemList.bind(this));
    con.regCallback(
      no.MSG_GOLD_STALL_GOODS_LIST,
      this.onGoldStallItemList.bind(this),
    );
    con.regCallback(no.MSG_CHARGE_INFO, this.onChargeInfo.bind(this));
    con.regCallback(no.MSG_GENERAL_NOTIFY, this.onGeneralNotify.bind(this));
    con.regCallback(
      no.MSG_SYS_AUCTION_GOODS_LIST,
      this.onSysAuctionGoodsList.bind(this),
    );
    con.regCallback(
      no.MSG_SYS_AUCTION_UPDATE_GOODS,
      this.onSysAuctionGoodsUpdate.bind(this),
    );
    con.regCallback(no.MSG_CONFIRM_DLG, this.onConfirmDlg.bind(this));
    con.regCallback(no.MSG_PLAY_SCENARIOD, this.onPlayScenariod.bind(this));
    con.regCallback(no.MSG_APPEAR, this.onAppear.bind(this));
    con.regCallback(no.MSG_DISAPPEAR, this.onDisAppear.bind(this));
    con.regCallback(no.MSG_MENU_LIST, this.onMenuList.bind(this));
    con.regCallback(no.MSG_TASK_PROMPT, this.onTaskPrompt.bind(this));
    con.regCallback(no.MSG_PLAY_INSTRUCTION, this.onPlayInstruction.bind(this));
    con.regCallback(no.MSG_GOODS_LIST, this.onGoodsList.bind(this));
    con.regCallback(
      no.MSG_OPEN_EXCHANGE_SHOP,
      this.onOpenExchangeShop.bind(this),
    );
    con.regCallback(no.MSG_SUBMIT_PET, this.onSubmitPet.bind(this));
    con.regCallback(no.MSG_INSIDER_INFO, this.onInsiderInfo.bind(this));
    con.regCallback(no.MSG_UPDATE_TEAM_LIST, this.onUpdateTeamList.bind(this));
    con.regCallback(no.MSG_MATCH_TEAM_STATE, this.onMatchTeamState.bind(this));
    con.regCallback(no.MSG_MESSAGE_EX, this.onMessageEx.bind(this));
    con.regCallback(no.MSG_PARTY_LIST_EX, this.onPartyListEx.bind(this));
    con.regCallback(
      no.MSG_REQUEST_SERVER_STATUS,
      this.onRequestServerStatus.bind(this),
    );
    con.regCallback(
      no.MSG_NOTIFY_SECURITY_CODE,
      this.onNotifySecurityCode.bind(this),
    );
    con.regCallback(no.MSG_MAILBOX_REFRESH, this.receiveAllMail.bind(this));
  }

  getTimeMs() {
    return Math.floor((os.uptime() - this.createTime) * 1000);
  }

  /** 当前所在地图名称 */
  getCurrentMapName() {
    if (MAP_INFO[this.data.map_id]) return MAP_INFO[this.data.map_id].map_name;

    return;
  }

  /** 获取师尊名称 */
  getFamilyBoss() {
    if (this.data.polar) {
      return CONSTANT.FAMILY_BOSS[this.data.polar] ?? undefined;
    }
    return undefined;
  }

  /** 发送消息 */
  sendCmd<K extends keyof SendEvent>(cmd: K, data: SendEvent[K][0]) {
    const { connection } = this.parent.modules;
    if (!connection.getConnectGS()) return;

    connection.sendCmd(cmd, data);
  }

  /** 切换地图 */
  enterMap(mapId: number) {
    this.sendCmd(no.CMD_TELEPORT, {
      map_id: mapId,
      x: 0,
      y: 0,
    });
  }

  /** 切换地图 */
  enterMapEx(mapId: number, dst_x: number, dst_y: number) {
    this.sendCmd(no.CMD_TELEPORT, {
      map_id: mapId,
      x: dst_x,
      y: dst_y,
    });
  }

  convertToClientSpace(mapX: number, mapY: number) {
    return {
      x: mapX * CONSTANT.PANE_WIDTH + CONSTANT.PANE_WIDTH / 2,
      y:
        this.obstacle.getSceneHeight() -
        mapY * CONSTANT.PANE_HEIGHT -
        CONSTANT.PANE_HEIGHT / 2,
    };
  }

  convertToMapSpace(x: number, y: number) {
    return {
      x: Math.floor(x / CONSTANT.PANE_WIDTH),
      y: Math.floor(
        (this.obstacle.getSceneHeight() - y) / CONSTANT.PANE_HEIGHT,
      ),
    };
  }

  /** 计算两点距离 */
  distance(x1: number, y1: number, x2: number, y2: number) {
    return Math.sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2));
  }

  setEndPos(mapX: number, mapY: number) {
    if (!this.data.id || !mapX || !mapY) {
      return;
    }

    if (!this.data.map_id) {
      this.logger.warn('[setEndPos]: 还未收到过图数据 Me.data.map_id 为空');
      return;
    }

    this.logger.info(
      `[setEndPos]: map_id:${this.data.map_id}, x:${mapX}, y:${mapY}`,
    );
    if (this.obstacle.IsObstacle(mapX, mapY)) {
      this.logger.warn(`[setEndPos]: (${mapX}, ${mapY}) 在障碍点上`);

      const pos = this.obstacle.GetNearestPos(mapX, mapY);

      if (0 != pos) {
        mapX = Math.floor(pos / 1000);
        mapY = pos % 1000;
      }
    }

    let cPos = this.convertToClientSpace(mapX, mapY);
    const endX = cPos.x;
    const endY = cPos.y;

    let x = this.data.x;
    let y = this.data.y;
    if (this.moveCmds.length > 0) {
      x = this.moveCmds[this.moveCmds.length - 1][0];
      y = this.moveCmds[this.moveCmds.length - 1][1];
    }
    cPos = this.convertToClientSpace(x, y);
    const curX = cPos.x;
    const curY = cPos.y;

    // this.obstacle.FindPath 中是以原始大小进行计算的，所以需要进行换算
    const sceneH = this.obstacle.getSceneHeight();
    const rawBeginX = Math.floor(curX / CONSTANT.MAP_SCALE);
    const rawBeginY = Math.floor((sceneH - curY) / CONSTANT.MAP_SCALE);
    const rawEndX = Math.floor(endX / CONSTANT.MAP_SCALE);
    const rawEndY = Math.floor((sceneH - endY) / CONSTANT.MAP_SCALE);

    // const badpath = false;
    const paths = this.obstacle.FindPath(
      rawBeginX,
      rawBeginY,
      rawEndX,
      rawEndY,
    );
    if (!paths) {
      this.logger.info(
        '[setEndPos]:from:' + this.data.map_id + ', x:' + x + ', y:' + y,
      );
      this.logger.info(
        '[setEndPos]:to:' + this.data.map_id + ', x:' + mapX + ', y:' + mapY,
      );
      return;
    }

    const count = paths.length;
    if (count > 1) {
      // 复制路径
      for (let i = 1; i < count; i++) {
        x = paths[i]['x' + i] * CONSTANT.MAP_SCALE;
        y = sceneH - paths[i]['y' + i] * CONSTANT.MAP_SCALE;

        const mPos = this.convertToMapSpace(x, y);
        this.moveToX(mPos.x);
        this.moveToY(mPos.y);
      }
    }

    // 开始移动
    this.beginMove();
  }

  clearWalkData() {
    this.moveCmds = [];
    if (this.moveCmdTimer) {
      this.clearTimeout(this.moveCmdTimer);
      this.moveCmdTimer = null;
    }
  }

  // 从 (curX, curY) 移到 (toX, curY)
  moveToX(toX: number) {
    let x = this.data.x;
    let y = this.data.y;

    if (this.moveCmds.length > 0) {
      x = this.moveCmds[this.moveCmds.length - 1][0];
      y = this.moveCmds[this.moveCmds.length - 1][1];
    }

    if (x == toX) {
      return;
    }

    if (x < toX) {
      for (x += 1; x <= toX; ++x) {
        this.moveCmds.push([Math.abs(x), y]);
      }
    } else {
      for (x -= 1; x >= toX; --x) {
        this.moveCmds.push([Math.abs(x), y]);
      }
    }
  }

  // 从 (curX, curY) 移到 (toX, curY)
  moveToX2(x: number, y: number, moveCmds: [number, number][], toX: number) {
    if (moveCmds.length > 0) {
      x = moveCmds[moveCmds.length - 1][0];
      y = moveCmds[moveCmds.length - 1][1];
    }

    if (x == toX) {
      return;
    }

    if (x < toX) {
      for (x += 1; x <= toX; ++x) {
        moveCmds.push([Math.abs(x), y]);
      }
    } else {
      for (x -= 1; x >= toX; --x) {
        moveCmds.push([Math.abs(x), y]);
      }
    }
  }

  // 从 (curX, curY) 移到 (curX, toY)
  moveToY(toY: number) {
    let x = this.data.x;
    let y = this.data.y;

    if (this.moveCmds.length > 0) {
      x = this.moveCmds[this.moveCmds.length - 1][0];
      y = this.moveCmds[this.moveCmds.length - 1][1];
    }

    if (y == toY) {
      return;
    }

    if (y < toY) {
      for (y += 1; y <= toY; ++y) {
        this.moveCmds.push([x, Math.abs(y)]);
      }
    } else {
      for (y -= 1; y >= toY; --y) {
        this.moveCmds.push([x, Math.abs(y)]);
      }
    }
  }

  // 从 (curX, curY) 移到 (curX, toY)
  moveToY2(x: number, y: number, moveCmds: [number, number][], toY: number) {
    if (moveCmds.length > 0) {
      x = moveCmds[moveCmds.length - 1][0];
      y = moveCmds[moveCmds.length - 1][1];
    }

    if (y == toY) {
      return;
    }

    if (y < toY) {
      for (y += 1; y <= toY; ++y) {
        moveCmds.push([x, Math.abs(y)]);
      }
    } else {
      for (y -= 1; y >= toY; --y) {
        moveCmds.push([x, Math.abs(y)]);
      }
    }
  }
  /** 驱动队员移动 */
  teamMemberMove(info: { id: number; x: number; y: number }) {
    let member = this.teamData[this.data.id];

    if (!member || member.index != 0)
      // 自己不是队长
      return;

    member = this.teamData[info.id];
    if (!member)
      // 不是本队伍的队员
      return;

    const moveCmds: [number, number][] = [];
    let endX = this.lastX ? this.lastX : this.data.x;
    let endY = this.lastY ? this.lastY : this.data.y;
    let cPos = this.convertToClientSpace(endX, endY);
    endX = cPos.x;
    endY = cPos.y;

    let x = info.x;
    let y = info.y;
    cPos = this.convertToClientSpace(x, y);
    const curX = cPos.x;
    const curY = cPos.y;

    // this.obstacle.FindPath 中是以原始大小进行计算的，所以需要进行换算
    const sceneH = this.obstacle.getSceneHeight();
    const rawBeginX = Math.floor(curX / CONSTANT.MAP_SCALE);
    const rawBeginY = Math.floor((sceneH - curY) / CONSTANT.MAP_SCALE);
    const rawEndX = Math.floor(endX / CONSTANT.MAP_SCALE);
    const rawEndY = Math.floor((sceneH - endY) / CONSTANT.MAP_SCALE);

    const paths = this.obstacle.FindPath(
      rawBeginX,
      rawBeginY,
      rawEndX,
      rawEndY,
    );
    if (!paths) {
      this.logger.info(
        `[teamMemberMove]: from:${this.data.map_id}, x:${x}, y:${y}`,
      );
      this.logger.info(
        `[teamMemberMove]: to:${this.data.map_id}, x:${endX}, y:${endY}`,
      );
      return;
    }

    const count = paths.length;
    if (count > 1) {
      // 复制路径
      for (let i = 1; i < count; i++) {
        x = paths[i]['x' + i] * CONSTANT.MAP_SCALE;
        y = sceneH - paths[i]['y' + i] * CONSTANT.MAP_SCALE;

        const mPos = this.convertToMapSpace(x, y);
        this.moveToX2(info.x, info.y, moveCmds, mPos.x);
        this.moveToY2(info.x, info.y, moveCmds, mPos.y);
      }
    }

    // 开始移动
    if (moveCmds.length == 0) {
      return;
    }

    let num = MAX_MOVE_STEP;
    if (num > moveCmds.length) num = moveCmds.length;

    const data: {
      id: number;
      map_id: number;
      map_index: number;
      count: number;
      dir: number;
      send_time: number;
      [key: string]: number;
    } = {
      id: info.id,
      map_id: this.data.map_id,
      map_index: this.data.map_index,
      count: num,
      dir: this.data.dir,
      send_time: this.getTimeMs(),
    };
    for (let i = 0; i < num; ++i) {
      const pos = moveCmds.shift();
      if (!pos) {
        break;
      }
      data['x' + i] = pos[0];
      data['y' + i] = pos[1];
    }

    this.sendCmd(no.CMD_OTHER_MOVE_TO, data);
  }

  /** 移动到某点周围 */
  moveToAround(maxRandomAround: number) {
    let randomX = Math.floor(Math.random() * maxRandomAround + 1);
    let randomY = Math.floor(Math.random() * maxRandomAround + 1);
    if (Math.random() >= 0.5) randomX += this.data.x;
    else randomX = this.data.x - randomX;

    if (Math.random() >= 0.5) randomY += this.data.y;
    else randomY = this.data.y - randomY;

    // 设置目标点
    this.setEndPos(randomX, randomY);
  }

  /** 停止自动走路 */
  stopAutoWalk() {
    this.stopWalk = true;

    this.isRandomWalkCfg = false;

    this.autoWalking = false;

    this.clearWalkData();
  }

  /** 在试道场内行走 */
  walkInShiDaoChang() {
    if (38004 != this.data.map_id) return;

    this.autoWalking = true;
    for (let i = 0; i < 400; ++i) {
      this.moveToAround(3);
    }
  }

  /** 行走到李总兵身边 */
  walkToLiZongbing() {
    // 先飞到临时地图
    this.enterMap(CONFIG.tempMap);

    this.setTimeout(() => {
      this.enterMap(CONFIG.lizongbingRoutes.mapId);
    }, 1300);

    this.setTimeout(() => {
      if (this.data.map_id != CONFIG.lizongbingRoutes.mapId) {
        return;
      }
      this.setEndPos(
        CONFIG.lizongbingRoutes.destPos[0],
        CONFIG.lizongbingRoutes.destPos[1],
      );
      this.moveToAround(8);
    }, 5000);
  }

  /** 自动走路 */
  autoWalk(mapId: number) {
    if (!CONFIG.walkPath[mapId]) {
      console.log('[autoWalk]Not found walk path for map:', mapId);
      return;
    }

    this.autoWalking = true;
    this.enterMap(CONFIG.tempMap);
    this.enterMap(mapId);

    this.setTimeout(() => {
      const path = CONFIG.walkPath[mapId];
      if (path[0].length > 0) {
        for (const cmd of path[0]) {
          if ('x' in cmd) {
            this.moveToX(cmd.x);
          }

          if ('y' in cmd) {
            this.moveToY(cmd.y);
          }
        }
      }

      this.continueWalk();
    }, 500);
  }

  /**  随机走一下，回到原点 */
  randomSomePosAndBack() {
    const x = this.data.x;
    const y = this.data.y;

    if (!this.obstacle.IsObstacle(x + 1, y)) {
      this.moveToX(x + 1);
    } else if (!this.obstacle.IsObstacle(x - 1, y)) {
      this.moveToX(x - 1);
    } else if (!this.obstacle.IsObstacle(x, y + 1)) {
      this.moveToY(y + 1);
    } else if (!this.obstacle.IsObstacle(x, y - 1)) {
      this.moveToY(y - 1);
    }

    this.moveCmds.push([x, y]);

    // 开始移动
    this.beginMove();
  }

  /** 自动走路某一坐标 */
  beginAutoWalk(mapId: number, x: number, y: number) {
    if (this.data.map_id != mapId) {
      this.enterMap(mapId);
    }

    this.clearWalkData();

    this.setTimeout(() => {
      if (this.data.map_id != mapId) {
        return;
      }

      this.setEndPos(x, y);
    }, 2000);
  }

  continueWalk() {
    if (this.moveCmdTimer) {
      this.clearTimeout(this.moveCmdTimer);
      this.moveCmdTimer = null;
    }

    if (!this.autoWalking && !this.isRandomWalkCfg) {
      return;
    }

    if (this.data.map_id == 38004) {
      this.walkInShiDaoChang();
      return;
    }

    if (this.isRandomWalkCfg) {
      if (CONFIG.randomWalkRoutes[this.data.map_id]) {
        this.randomWalkMove(CONFIG.randomWalkRoutes[this.data.map_id].interval);
        return;
      } else {
        this.isRandomWalkCfg = false;
      }
    }

    const path = CONFIG.walkPath[this.data.map_id];
    if (!path || path[1].length == 0) {
      this.autoWalking = false;
      console.log(
        '[continueWalk] Not found walk path for map:',
        this.data.map_id,
      );
      return;
    }

    for (const cmd of path[1]) {
      if ('x' in cmd) {
        this.moveToX(cmd.x);
      }

      if ('y' in cmd) {
        this.moveToY(cmd.y);
      }
    }

    // 开始移动
    this.beginMove();
  }

  /** 设置是否开启自动战斗 */
  sendAutoFight(autoFight: number | boolean) {
    if (autoFight) this.autoFight = 1;
    else this.autoFight = 0;

    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_START_AUTO_FIGHT,
      para1: '' + this.autoFight,
      para2: '',
    });
  }

  autoCombatTest(type: number) {
    // 准备战斗
    if (type == 0) this.sendChatEx('auto_combat_test 0');
    else this.sendChatEx('auto_combat_test 1');
  }

  sendChatEx(message: string) {
    this.sendCmd(no.CMD_CHAT_EX, {
      channel: 2,
      comp: 0,
      org_len: message.length,
      msg: message,
      // item_ids: {},
      duration: 0,
      url: '',
    });
  }

  sendTellEx(channel: number, message: string) {
    this.sendCmd(no.CMD_CHAT_EX, {
      channel: channel,
      comp: 0,
      org_len: message.length,
      msg: message,
      // item_ids: {},
      duration: 0,
      url: '',
    });
  }

  /** 设置是否显示更多玩家 */
  setShowMoreUsers(showMore?: boolean) {
    let value = 0;
    if (showMore) value = 1;

    this.sendCmd(no.CMD_SET_SETTING, {
      key: 'sight_scope',
      value: value,
    });
  }

  /** 开始移动 */
  beginMove() {
    if (this.moveCmdTimer) {
      this.clearTimeout(this.moveCmdTimer);
      this.moveCmdTimer = null;
    }

    this.moveCmdTimer = this.setTimeout(
      this.sendMoveCmd.bind(this),
      SEND_MOVE_CMD_INTERVAL,
    );
  }

  /** 发送移动命令 */
  sendMoveCmd() {
    if (this.moveCmdTimer) {
      this.clearTimeout(this.moveCmdTimer);
    }

    if (!this.data.id || this.inCombat) {
      return;
    }

    if (this.moveCmds.length == 0) {
      return;
    }

    const member = this.teamData[this.data.id];
    if (member && member.index != 0) {
      // 不是队长
      this.clearWalkData();
      return;
    }

    let num = MAX_MOVE_STEP;
    if (num > this.moveCmds.length) num = this.moveCmds.length;

    const data: {
      id: number;
      map_id: number;
      map_index: number;
      count: number;
      dir: number;
      send_time: number;
      [k: string]: number;
    } = {
      id: this.data.id,
      map_id: this.data.map_id,
      map_index: this.data.map_index,
      count: num,
      dir: this.data.dir,
      send_time: this.getTimeMs(),
    };
    for (let i = 0; i < num; ++i) {
      const pos = this.moveCmds.shift();
      if (!pos) {
        continue;
      }
      data['x' + i] = pos[0];
      data['y' + i] = pos[1];
      this.lastX = pos[0];
      this.lastY = pos[1];
    }

    this.sendCmd(no.CMD_MULTI_MOVE_TO, data);

    for (const memberId in this.teamData) {
      if (memberId + '' === this.data.id + '') continue;

      data.id = Number(memberId);
      this.sendCmd(no.CMD_OTHER_MOVE_TO, data);
    }

    if (this.moveCmds.length > 0) {
      this.moveCmdTimer = this.setTimeout(
        this.sendMoveCmd.bind(this),
        SEND_MOVE_CMD_INTERVAL,
      );
    } else if (this.autoWalking || this.isRandomWalkCfg) {
      this.moveCmdTimer = this.setTimeout(
        this.continueWalk.bind(this),
        SEND_MOVE_CMD_INTERVAL,
      );
    }
  }

  /** 更新数据 */
  onUpdate(info: MessageData<no.MSG_UPDATE>) {
    if (
      null == info.gold_coin && // TODO 因为角色和宠物复用了消息 MSG_UPDATE，所以这里认为有金元宝数据说明是玩家，后续考虑优化
      this.data.id &&
      this.data.id != info.id
    )
      // 不是玩家，不更新
      return;

    const { instruction } = this.parent.modules;

    let flag = 0;
    for (const k in info) {
      const newVal = info[k];
      const oldVal = this.data[k];
      this.data[k] = newVal;

      switch (k) {
        case 'level':
          flag = newVal as number;
          if (oldVal != null && oldVal != newVal) {
            // 升级了
            this.sendCmd(no.CMD_LEARN_SKILL, {
              id: this.data.id,
              skill_no: 501,
              up_level: 10,
            });
            instruction.onLevelUp(oldVal, newVal as number);
          }

          //   if (this.data.gold_coin && this.data.gold_coin > 0 && newVal < 100000000) {
          //     // 购买金钱
          //     this.sendCmd("CMD_OPEN_ONLINE_MALL", {});
          //     this.sendCmd("CMD_BUY_FROM_ONLINE_MALL", {});
          //   }
          //   break;
          // case "cash":
          //   if (this.data.gold_coin && this.data.gold_coin > 0 && newVal < 100000000) {
          //     // 购买金钱
          //     this.sendCmd("CMD_OPEN_ONLINE_MALL", {});
          //     this.sendCmd("CMD_BUY_FROM_ONLINE_MALL", {});
          //   }
          break;
        case 'extra_life':
          //气血？
          if ((newVal as number) <= 1200000 && flag >= 70) {
            // 补充储备
            this.sendCmd(no.CMD_GENERAL_NOTIFY, {
              type: GEN_NO.NOTIFY_FAST_ADD_EXTRA,
              para1: '' + { extra_life: 1 }[k],
              para2: '',
            });
          }
          break;
        case 'extra_mana':
          //法力？
          if ((newVal as number) <= 1200000 && flag >= 70) {
            // 补充储备
            this.sendCmd(no.CMD_GENERAL_NOTIFY, {
              type: GEN_NO.NOTIFY_FAST_ADD_EXTRA,
              para1: '' + { extra_mana: 2 }[k],
              para2: '',
            });
          }
          break;
        case 'backup_loyalty':
          //忠诚？
          if ((newVal as number) <= 600 && flag >= 70) {
            // 补充储备
            this.sendCmd(no.CMD_GENERAL_NOTIFY, {
              type: GEN_NO.NOTIFY_FAST_ADD_EXTRA,
              para1: '' + { backup_loyalty: 3 }[k],
              para2: '',
            });
          }
          break;

        default:
          break;
      }
    }
  }

  // 进入游戏
  onEnterGame(info: MessageData<no.MSG_ENTER_GAME>) {
    this.data.serverName = info.name;

    if (this.loginTimer) {
      this.clearTimeout(this.loginTimer);
      this.loginTimer = null;
    }
  }

  // 进入地图
  onEnterRoom(info: MessageData<no.MSG_ENTER_ROOM> & { id?: number }) {
    const { autoWalk } = this.parent.modules;

    info.id = this.data.id;
    if (this.data.map_id == null || this.data.map_id != info.map_id) {
      let mapId: number | undefined = info.map_id;

      if (MAP_INFO[mapId]) {
        if (MAP_INFO[mapId].map_obstacle_id) {
          mapId = MAP_INFO[mapId].map_obstacle_id;
        } else if (MAP_INFO[mapId].map_id) {
          mapId = MAP_INFO[mapId].map_id;
        }
      }

      if (mapId) {
        this.obstacle.changeMap(mapId);
      }
    }

    this.clearWalkData();

    this.onUpdate(info as any);

    // 继续自动寻路
    autoWalk.enterRoomContinueAutoWalk();
  }

  // 服务器返回的移动确认消息
  onMoved(info: MessageData<no.MSG_MOVED>) {
    if (info.id != this.data.id) return;
    const { autoWalk } = this.parent.modules;

    this.onUpdate(info as any);
    autoWalk.onMoved();
  }

  // 发送结束战斗动画的消息
  sendEndAnimate(waitCmdTime: number) {
    if (this.inCombat && waitCmdTime == this.lastWaitCmdTime)
      this.sendCmd(no.CMD_C_END_ANIMATE, { ans: 1 });
  }

  // 回合战斗等待命令
  onWaitCommand(_info: MessageData<no.MSG_C_WAIT_COMMAND>) {
    const ms = this.getTimeMs();

    // 记录最后一次登录命令的时间
    this.lastWaitCmdTime = ms;

    if (!this.autoFight) {
      // 自动战斗
      this.sendAutoFight(true);
    }

    // 防止卡战斗，多发点结束动画
    this.setTimeout(this.sendEndAnimate.bind(this, ms), 10000);
    this.setTimeout(this.sendEndAnimate.bind(this, ms), 20000);
    this.setTimeout(this.sendEndAnimate.bind(this, ms), 30000);
    this.setTimeout(this.sendEndAnimate.bind(this, ms), 40000);
  }

  // 地图中结点间随机行走初始设置
  randomWalkInMap(mapId: number) {
    // 如果没有配置路线
    if (!CONFIG.randomWalkRoutes[mapId]) return;

    // 先飞到临时地图
    this.enterMap(CONFIG.tempMap);

    this.setTimeout(() => {
      this.enterMap(mapId);
    }, 1300);

    this.clearWalkData();

    // 1秒后开始行走
    this.setTimeout(() => {
      // 设置当前结点
      if (this.data.map_id != mapId) {
        return;
      }

      this.isRandomWalkCfg = true;
      this.data.cur_node = CONFIG.randomWalkRoutes[mapId].initNode.node;
      this.randomWalkMove();
    }, 5000);
  }

  randomWalkMove(interval?: number) {
    if (!CONFIG.randomWalkRoutes[this.data.map_id]) {
      return;
    }

    if (interval && interval > 1) {
      this.setTimeout(this.randomWalkMove.bind(this), interval * 1000);
      return;
    }

    let nodeLength = 0;
    let nodeIndex;
    let nodeInfo;

    // 计算随机结点
    nodeLength = getMapLength(
      CONFIG.randomWalkRoutes[this.data.map_id].nodes[this.data.cur_node],
    );
    nodeIndex = Math.floor(Math.random() * nodeLength);

    // 找到要使用的结点
    for (const key in CONFIG.randomWalkRoutes[this.data.map_id].nodes[
      this.data.cur_node
    ]) {
      if (nodeIndex-- > 0) continue;

      // 取当前行走的key值
      nodeInfo =
        CONFIG.randomWalkRoutes[this.data.map_id].nodes[this.data.cur_node][
          key
        ];

      // 更新当前结点
      this.data.cur_node = Number(key);

      // 先走到下个起始点
      this.setEndPos(nodeInfo[0], nodeInfo[1]);
      break;
    }
  }

  /** 随机换线 */
  randomSwitchServer(num: number) {
    const { gsLines } = this.parent.clientConfig;

    if (!gsLines) {
      this.logger.error('[randomSwitchServer]Not found gs lines config');
      return;
    }

    const interval = Math.random() * 10 * 1000;

    if (--num > 0) {
      this.setTimeout(
        this.randomSwitchServer.bind(this, num),
        interval + 30000,
      );
    }

    if (this.isInswitchServer)
      // 正在换线中
      return;

    const start = Math.floor(gsLines.length * Math.random());

    for (let i = start; i < gsLines.length + start; ++i) {
      const serverName = gsLines[i % gsLines.length];
      if (serverName != this.data.serverName) {
        this.setTimeout(() => {
          this.sendCmd(no.CMD_SWITCH_SERVER, {
            serverName: serverName,
          });
        }, interval);
        return;
      }
    }
  }

  // 作为队员开始匹配
  teamMatchMember(type: number) {
    // 离开队伍
    this.sendCmd(no.CMD_QUIT_TEAM, {});

    // 请求匹配
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_START_MATCH_MEMBER,
      para1: '' + type, // 1:除暴，2:降妖，13:巡逻
      para2: '',
    });
  }

  // 作为队伍开始匹配
  teamMatchTeam(type: number) {
    // 离开队伍
    this.sendCmd(no.CMD_QUIT_TEAM, {});

    // 取消匹配
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_CANCEL_MATCH_MEMBER,
      para1: '',
      para2: '',
    });

    // 创建队伍
    this.sendCmd(no.CMD_REQUEST_JOIN, {
      peer_name: this.data.name,
      id: this.data.id,
      ask_type: 'request_join',
    });

    // 开始匹配
    this.sendCmd(no.CMD_START_MATCH_TEAM_LEADER, {
      type: type, // 1:除暴，2:降妖，13:巡逻
      minLevel: this.data.level,
      maxLevel: this.data.level + 9,
    });
  }

  // 行走到初始点附近
  randomBirthPos() {
    // 先飞到临时地图
    this.enterMap(CONFIG.tempMap);

    this.setTimeout(() => {
      this.enterMap(CONFIG.birthRoutes.mapId);
    }, 1300);

    this.setTimeout(() => {
      if (this.data.map_id != CONFIG.birthRoutes.mapId) {
        return;
      }

      this.setEndPos(
        CONFIG.birthRoutes.destPos[0],
        CONFIG.birthRoutes.destPos[1],
      );
      this.moveToAround(8);
    }, 5000);
  }

  // 进入战斗
  onStartCombat(_info: MessageData<no.MSG_C_START_COMBAT>) {
    this.inCombat = true;

    this.setTimeout(() => {
      this.sendCmd(no.CMD_C_END_ANIMATE, { ans: 0 });
    }, 1000);
  }

  // 战斗结束
  onEndCombat(_info: MessageData<no.MSG_C_END_COMBAT>) {
    this.setTimeout(() => {
      this.inCombat = false;
      if (this.autoWalking || this.isRandomWalkCfg) {
        this.sendMoveCmd();
      }

      // 继续做任务
      this.onTaskPromptEx(this.taskData);
    }, 100);
  }

  // 模拟行走过图
  simulateWalking() {
    // 如果没有配置路线
    if (!CONFIG.walkAndFlyRoutes) return;

    // 设置当前步数
    this.data.currentStep = 0;
    this.data.circleCou = 1;

    this.stopAutoWalk();

    // 1秒后开始行走
    this.setTimeout(() => {
      this.continueSimulateWalking();
    }, 1000);
  }

  // 开始下步行走
  continueSimulateWalking() {
    if (this.isRandomWalkCfg || this.autoWalking) {
      return;
    }

    const routes = CONFIG.walkAndFlyRoutes.routes;

    if (!this.data.id) return;

    if (this.data.currentStep >= routes.length) {
      if (
        CONFIG.walkAndFlyRoutes.circleNum == -1 ||
        CONFIG.walkAndFlyRoutes.circleNum > this.data.circleCou
      ) {
        this.data.currentStep = 0;
        this.data.circleCou++;
      } else {
        console.log('行走结束\n');
        return;
      }
    }

    const item = routes[this.data.currentStep];

    switch (item.cmd) {
      case 'cmd_multi_move_to':
        // 移动
        if (item.map_id == this.data.map_id && item.destPos) {
          this.setEndPos(item.destPos[0], item.destPos[1]);
        }
        break;

      case 'cmd_teleport':
        if (item.map_id && item.x && item.y) {
          // 过图
          this.enterMapEx(item.map_id, item.x, item.y);
        }
        break;

      default:
        break;
    }
    // 如果行走还未结束
    if (routes.length > this.data.currentStep) {
      let ti = routes[this.data.currentStep].delayTime;

      // 存在拼接的路线
      if (ti < 0 || ti > 600) ti = 1;
      ti *= 1000;

      // 正常触发下一步
      this.setTimeout(
        () => {
          this.continueSimulateWalking();
        },
        ti + Math.random() * CONFIG.randomWalk,
      );
    } else console.log('行走结束\n');

    this.data.currentStep++;
  }

  // 更新宠物信息
  onUpdatePets(info: MessageData<no.MSG_UPDATE_PETS>) {
    if (0 == info.count) return;

    for (let i = 0; i < info.count; ++i) this.pets[info[i].id] = info[i];
  }

  // 设置拥有者
  onSetOwner(info: MessageData<no.MSG_SET_OWNER>) {
    if (0 != info.owner_id) return;

    // 删除宠物
    delete this.pets[info.id];
  }

  // 通知自己的摆摊信息
  onStallMine(info: MessageData<no.MSG_STALL_MINE>) {
    this.collectStallStat('putAwayGoods', true);
    this.collectStallStat('removeGoods', true);
    this.collectStallStat('takeCash', true);

    this.stallInfo = info;
  }

  // 更新道具信息
  onUpdateInventory(info: MessageData<no.MSG_INVENTORY>) {
    if (0 == info.count) return;

    for (let i = 0; i < info.count; ++i) {
      if (!info[i])
        // 需要删除该道具
        delete this.items[info[i].pos];
      // 更新数据
      else this.items[info[i].pos] = info[i];
    }
  }

  // 收到搜索结果
  onStallSearchResult() {
    this.collectStallStat('searchGoods', true);
  }

  // 收到摆摊查询结果
  onStallItemList(info: MessageData<no.MSG_STALL_ITEM_LIST>) {
    const now = os.uptime();

    this.collectStallStat('reqGoods', true);
    this.stallStat.buyGoods.reqOk = true;

    // 发起购买请求
    const i_offset = Math.floor(Math.random() * info.count);
    for (let i = 0; i < info.count; ++i) {
      let key = i + i_offset;
      if (key >= info.count) key -= info.count;

      if (info.itemList[key].is_my_goods)
        // 自己的不购买
        continue;

      // 请求购买商品
      ++this.stallStat.buyGoods.statObj.buyCount;
      this.stallStat.buyGoods.lastBuyOpTime = now;
      this.sendCmd(no.CMD_BUY_FROM_STALL, {
        id: info.itemList[key].id,
        amount: 1,
        price: info.itemList[key].price,
        type: 1,
        path_str: '',
        page_str: '',
      });

      break;
    }
  }

  // 设置摆摊压测类型
  setStallType(type: string) {
    let key, statObj;

    // 设置类型
    this.stallStat.type = type;

    // 删除其他类型的最后操作时间
    for (key in this.stallStat) {
      statObj = this.stallStat[key];
      if (statObj instanceof Object) {
        // 是一个对象
        delete statObj.lastBuyOpTime;
        delete statObj.lastReqOpTime;
        delete statObj.lastOpTime;
      }
    }
  }

  // 获取摆摊的空位置
  getStallIdlePos() {
    let total, i;

    if (isNaN((total = this.stallInfo.stallTotalNum))) {
      // 还没有数据，请求之
      this.sendCmd(no.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_OPEN_MY_STALL,
        para1: '',
        para2: '',
      });

      return -1;
    }

    for (i = 1; i <= total; ++i) {
      if (this.stallInfo.items[i] == undefined)
        // 找到啦
        return i;
    }

    // 已满
    return 0;
  }

  // 摆摊上架
  stallPutAwayGoods(index: number, statObj: any, put_one: boolean) {
    const now = os.uptime();

    let price, item;

    if (0 == index) {
      this.setStallType('putAwayGoods');

      // 初始化统计信息
      this.stallStat.putAwayGoods = {
        statObj: statObj, // 外部统计对象
        lastOpTime: 0, // 最后操作时间
      };
    }

    if ('putAwayGoods' != this.stallStat.type)
      // 已经变换类型了
      return;

    if (now - this.stallStat.putAwayGoods.lastOpTime < 30) {
      // 再尝试摆商品
      this.setTimeout(() => {
        this.stallPutAwayGoods(index, statObj, put_one);
      }, 100);

      return;
    }

    const pos = this.getStallIdlePos();
    if (0 == pos)
      // 已经摆满了
      return;

    if (-1 == pos) {
      // 1 秒钟后再尝试摆商品
      this.setTimeout(() => {
        this.stallPutAwayGoods(index, statObj, put_one);
      }, 100);
      return;
    }

    if (0 == index) {
      // 摆宠物
      let pet_key = '0';
      for (pet_key in this.pets) break;

      const pet_id = Number(pet_key);
      if (pet_id > 0) {
        this.sendCmd(no.CMD_SET_STALL_GOODS, {
          inventoryPos: pet_id,
          price: Math.round((Math.random() * 0.1 + 0.95) * 10000),
          pos: pos,
          type: 2,
          amount: 1,
        });

        this.stallStat.putAwayGoods.lastOpTime = now;
        ++statObj.count;
      }

      if (put_one)
        // 只上架一个宠物
        return;

      // 包裹的起始位置
      index = 41;
    } else {
      // 摆道具
      for (; index < 200; ++index) {
        item = this.items[index];
        if (item instanceof Object) {
          // 找到道具了
          price = CONFIG.stallPriceBase[item.name];
          if (price == undefined) price = 10000;

          this.sendCmd(no.CMD_SET_STALL_GOODS, {
            inventoryPos: index,
            price: price,
            pos: pos,
            type: 1,
            amount: 1,
          });

          // 从下一个包裹格子开始
          ++index;
          ++statObj.count;
          this.stallStat.putAwayGoods.lastOpTime = now;
          break;
        }
      }
    }

    if (index < 200)
      // 1 秒钟后再尝试摆下一个商品
      this.setTimeout(() => {
        this.stallPutAwayGoods(index, statObj, put_one);
      }, 100);
  }

  // 收到所有邮件
  receiveAllMail(info: MessageData<no.MSG_MAILBOX_REFRESH>) {
    const valuesArray = Object.values(info);

    valuesArray.forEach((item) => {
      this.allMailInfo.push(item);
    });
  }

  // 获取下架的商品gid
  getStallRemovePos(index: number) {
    let total, i;

    if (isNaN((total = this.stallInfo.stallTotalNum))) {
      // 还没有数据，请求之
      this.sendCmd(no.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_OPEN_MY_STALL,
        para1: '',
        para2: '',
      });

      return -1;
    }

    for (i = index; i <= total; ++i) {
      if (this.stallInfo.items[i] != undefined)
        // 找到啦
        return i;
    }

    return 0;
  }

  // 摆摊下架
  stallRemoveGoods(index: number, statObj: any, remove_one: boolean) {
    const now = os.uptime();

    if (0 == index) {
      this.setStallType('removeGoods');

      // 初始化统计信息
      this.stallStat.removeGoods = {
        statObj: statObj, // 外部统计对象
        lastOpTime: 0, // 最后操作时间
      };
    }

    if ('removeGoods' != this.stallStat.type)
      // 已经变换类型了
      return;

    if (now - this.stallStat.removeGoods.lastOpTime < 30) {
      // 再尝试摆商品
      this.setTimeout(() => {
        this.stallRemoveGoods(index, statObj, remove_one);
      }, 100);

      return;
    }

    const pos = this.getStallRemovePos(index);
    if (0 == pos)
      // 没有需要下架的了
      return;

    if (-1 == pos) {
      // 秒钟后再尝试摆商品
      this.setTimeout(() => {
        this.stallRemoveGoods(index, statObj, remove_one);
      }, 100);

      return;
    }

    // 发起请求
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_STALL_REMOVE_GOODS,
      para1: this.stallInfo.items[pos].id,
      para2: '',
    });

    this.stallStat.removeGoods.lastOpTime = now;
    ++statObj.count;

    if (!remove_one)
      // 继续下一个
      this.setTimeout(() => {
        this.stallRemoveGoods(pos + 1, statObj, remove_one);
      }, 100);
  }

  // 摆摊搜索
  stallSearchGoods(statObj: any) {
    const now = os.uptime();

    this.setStallType('searchGoods');

    // 初始化统计信息
    this.stallStat.searchGoods = {
      statObj: statObj, // 外部统计对象
      lastOpTime: now, // 最后操作时间
    };

    ++statObj.count;
    let i = Math.floor(Math.random() * CONFIG.stallSearch.length);
    const condition = CONFIG.stallSearch[i];
    let extra = condition.extra;
    if (condition.key == '宠物_普通') {
      i = Math.floor(Math.random() * CONFIG.stallSearchPet.length);
      extra = extra.replace('%s', CONFIG.stallSearchPet[i]);
    } else if (
      condition.key == '装备_男帽_50' ||
      condition.key == '超级黑水晶_武器_50'
    ) {
      i = Math.floor(Math.random() * 8000);
      extra = extra.replace('%d', '' + i);
      extra = extra.replace('%d', '' + (i + 2000));
    }

    // 发起请求
    this.sendCmd(no.CMD_MARKET_SEARCH_ITEM, {
      key: condition.key,
      extra: extra,
      type: condition.type,
    });
  }

  // 摆摊购买
  stallBuyGoods(statObj: any, is_start: boolean) {
    const now = os.uptime();

    if (is_start) {
      this.setStallType('buyGoods');

      // 初始化统计信息
      this.stallStat.buyGoods = {
        statObj: statObj, // 外部统计对象
        lastReqOpTime: 0, // 请求数据最后操作时间
        reqOk: false, // 是否成功请求了数据
        lastBuyOpTime: 0, // 请求购买最后操作时间
      };
    }

    if ('buyGoods' != this.stallStat.type)
      // 已经变换类型了
      return;

    if (this.stallStat.buyGoods.reqOk)
      // 已经请求成功了
      return;

    ++statObj.reqCount;
    this.stallStat.buyGoods.lastReqOpTime = now;
    const i = Math.floor(Math.random() * CONFIG.stallReqList.length);

    // 请求数据，请求成功后购买其中一个商品
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_OPEN_STALL_LIST,
      para1: CONFIG.stallReqList[i],
      para2: '' + (Math.floor(Math.random() * 2) + 1) + ';1;1', // 随机页数
    });
  }

  // 提取金钱
  stallTakeCash(statObj: any) {
    const now = os.uptime();

    this.setStallType('takeCash');

    // 初始化统计信息
    this.stallStat.takeCash = {
      statObj: statObj, // 外部统计对象
      lastOpTime: now, // 最后操作时间
    };

    ++statObj.count;

    // 取钱
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_STALL_TAKE_CASH,
      para1: '',
      para2: '',
    });
  }

  // 通知自己的金元宝交易信息
  onGoldStallMine(info: MessageData<no.MSG_GOLD_STALL_MINE>) {
    this.collectGoldStallStat('putAwayGoods', true);
    this.collectGoldStallStat('removeGoods', true);
    this.collectGoldStallStat('takeCash', true);

    this.goldStallInfo = info;
  }

  // 收到金元宝交易搜索结果
  onGoldStallSearchResult(_info: MessageData<no.MSG_GOLD_STALL_SEARCH_GOODS>) {
    this.collectGoldStallStat('searchGoods', true);
  }

  // 收到金元宝交易查询结果
  onGoldStallItemList(info: MessageData<no.MSG_GOLD_STALL_GOODS_LIST>) {
    const now = os.uptime();

    this.collectGoldStallStat('reqGoods', true);
    this.goldStallStat.buyGoods.reqOk = true;

    // 发起购买请求
    const i_offset = Math.floor(Math.random() * info.count);
    for (let i = 0; i < info.count; ++i) {
      let key = i + i_offset;
      if (key >= info.count) key -= info.count;

      if (info.itemList[key].is_my_goods)
        // 自己的不购买
        continue;

      // 请求购买商品
      ++this.goldStallStat.buyGoods.statObj.buyCount;
      this.goldStallStat.buyGoods.lastBuyOpTime = now;
      this.sendCmd(no.CMD_GOLD_STALL_BUY_GOODS, {
        id: info.itemList[key].id,
        path_str: '',
        page_str: '',
        price: info.itemList[key].price,
        type: 1,
      });

      break;
    }
  }

  /** 设置金元宝交易压测类型 */
  setGoldStallType(type: string) {
    // 设置类型
    this.goldStallStat.type = type;

    // 删除其他类型的最后操作时间
    for (const key in this.goldStallStat) {
      const statObj = this.goldStallStat[key];
      if (statObj instanceof Object) {
        // 是一个对象
        delete statObj.lastBuyOpTime;
        delete statObj.lastReqOpTime;
        delete statObj.lastOpTime;
      }
    }
  }

  // 摆摊上架
  goldStallPutAwayGoods(index: number, statObj: any, put_one: boolean) {
    const now = os.uptime();

    if (0 == index) {
      this.setGoldStallType('putAwayGoods');

      // 初始化统计信息
      this.goldStallStat.putAwayGoods = {
        statObj: statObj, // 外部统计对象
        lastOpTime: 0, // 最后操作时间
      };
    }

    if ('putAwayGoods' != this.goldStallStat.type)
      // 已经变换类型了
      return;

    if (now - this.goldStallStat.putAwayGoods.lastOpTime < 30) {
      // 再尝试摆商品
      this.setTimeout(() => {
        this.goldStallPutAwayGoods(index, statObj, put_one);
      }, 100);

      return;
    }

    const pos = this.getGoldStallIdlePos();
    if (0 == pos)
      // 已经摆满了
      return;

    if (-1 == pos) {
      // 1 秒钟后再尝试摆商品
      this.setTimeout(() => {
        this.goldStallPutAwayGoods(index, statObj, put_one);
      }, 100);
      return;
    }

    if (0 == index) {
      // 摆宠物
      let pet_key = '0';
      for (pet_key in this.pets) break;

      const pet_id = Number(pet_key);
      if (pet_id > 0) {
        this.sendCmd(no.CMD_GOLD_STALL_PUT_GOODS, {
          inventoryPos: pet_id,
          price: Math.round((Math.random() * 0.1 + 0.95) * 10000),
          pos: pos,
          type: 2,
        });

        this.goldStallStat.putAwayGoods.lastOpTime = now;
        ++statObj.count;
      }

      if (put_one)
        // 只上架一个宠物
        return;

      // 包裹的起始位置
      index = 41;
    } else {
      // 摆道具
      for (; index < 200; ++index) {
        const item = this.items[index];
        if (item instanceof Object) {
          // 找到道具了
          const price = 10000;

          this.sendCmd(no.CMD_GOLD_STALL_PUT_GOODS, {
            inventoryPos: index,
            price: Math.round((Math.random() * 0.1 + 0.95) * price),
            pos: pos,
            type: 1,
          });

          // 从下一个包裹格子开始
          ++index;
          ++statObj.count;
          this.goldStallStat.putAwayGoods.lastOpTime = now;
          break;
        }
      }
    }

    if (index < 200)
      // 1 秒钟后再尝试摆下一个商品
      this.setTimeout(() => {
        this.goldStallPutAwayGoods(index, statObj, put_one);
      }, 100);
  }

  // 金元宝交易下架
  goldStallRemoveGoods(index: number, statObj: any, remove_one: boolean) {
    const now = os.uptime();

    if (0 == index) {
      this.setGoldStallType('removeGoods');

      // 初始化统计信息
      this.goldStallStat.removeGoods = {
        statObj: statObj, // 外部统计对象
        lastOpTime: 0, // 最后操作时间
      };
    }

    if ('removeGoods' != this.goldStallStat.type)
      // 已经变换类型了
      return;

    if (now - this.goldStallStat.removeGoods.lastOpTime < 30) {
      // 再尝试摆商品
      this.setTimeout(() => {
        this.goldStallRemoveGoods(index, statObj, remove_one);
      }, 100);

      return;
    }

    const pos = this.getGoldStallRemovePos(index);
    if (0 == pos)
      // 没有需要下架的了
      return;

    if (-1 == pos) {
      // 秒钟后再尝试摆商品
      this.setTimeout(() => {
        this.goldStallRemoveGoods(index, statObj, remove_one);
      }, 100);

      return;
    }

    // 发起请求
    this.sendCmd(no.CMD_GOLD_STALL_REMOVE_GOODS, {
      goods_gid: this.goldStallInfo.items[pos].id,
    });

    this.goldStallStat.removeGoods.lastOpTime = now;
    ++statObj.count;

    if (!remove_one)
      // 继续下一个
      this.setTimeout(() => {
        this.goldStallRemoveGoods(pos + 1, statObj, remove_one);
      }, 100);
  }

  // 金元宝交易搜索
  goldStallSearchGoods(statObj: any) {
    const now = os.uptime();

    this.setGoldStallType('searchGoods');

    // 初始化统计信息
    this.goldStallStat.searchGoods = {
      statObj: statObj, // 外部统计对象
      lastOpTime: now, // 最后操作时间
    };

    ++statObj.count;
    let i = Math.floor(Math.random() * CONFIG.goldStallSearch.length);
    const condition = CONFIG.goldStallSearch[i];
    let extra = condition.extra;
    if (condition.key == '宠物_变异') {
      i = Math.floor(Math.random() * CONFIG.goldStallSearchPet.length);
      extra = extra.replace('%s', CONFIG.goldStallSearchPet[i]);
    } else if (condition.key == '装备_男帽_50') {
      i = Math.floor(Math.random() * 8000);
      extra = extra.replace('%d', '' + i);
      extra = extra.replace('%d', '' + (i + 2000));
    }

    // 发起请求
    this.sendCmd(no.CMD_GOLD_STALL_SEARCH_GOODS, {
      key: condition.key,
      extra: extra,
      type: condition.type,
    });
  }

  // 金元宝交易购买
  goldStallBuyGoods(statObj: any, is_start: boolean) {
    const now = os.uptime();

    if (is_start) {
      this.setGoldStallType('buyGoods');

      // 初始化统计信息
      this.goldStallStat.buyGoods = {
        statObj: statObj, // 外部统计对象
        lastReqOpTime: 0, // 请求数据最后操作时间
        reqOk: false, // 是否成功请求了数据
        lastBuyOpTime: 0, // 请求购买最后操作时间
      };
    }

    if ('buyGoods' != this.goldStallStat.type)
      // 已经变换类型了
      return;

    if (this.goldStallStat.buyGoods.reqOk)
      // 已经请求成功了
      return;

    ++statObj.reqCount;
    this.goldStallStat.buyGoods.lastReqOpTime = now;
    const i = Math.floor(Math.random() * CONFIG.goldStallReqList.length);

    // 请求数据，请求成功后购买其中一个商品
    this.sendCmd(no.CMD_GOLD_STALL_OPEN, {
      path: CONFIG.goldStallReqList[i],
      page: '' + (Math.floor(Math.random() * 50) + 1) + ';1;1', // 随机页数
    });
  }

  // 金元宝交易提取金元宝
  goldStallTakeCash(statObj: any) {
    const now = os.uptime();

    this.setGoldStallType('takeCash');

    // 初始化统计信息
    this.goldStallStat.takeCash = {
      statObj: statObj, // 外部统计对象
      lastOpTime: now, // 最后操作时间
    };

    ++statObj.count;

    // 取钱
    this.sendCmd(no.CMD_GOLD_STALL_TAKE_CASH, {});
  }

  // 拍卖竞价
  auctionBidGoods(statObj: any, count: number) {
    const now = Date.now();

    if (0 == count)
      // 初始化统计信息
      this.auctionStat = {
        statObj: statObj, // 外部统计对象
        lastReqOpTime: {}, // 请求数据最后操作时间
        reqOk: false, // 是否成功请求了数据
        reqRetCount: 0, // 查询接返回次数
        lastBidOpTime: {}, // 请求竞价最后操作时间
        bidCount: 0, // 请求竞价次数
        bidRetCount: 0, // 请求竞价返回次数
      };

    ++statObj.reqCount;
    this.auctionStat.lastReqOpTime[count] = now;

    // 请求拍卖数据
    this.sendCmd(no.CMD_SYS_AUCTION_GOODS_LIST, {});
  }

  // 收到拍卖查询结果
  onSysAuctionGoodsList(info: MessageData<no.MSG_SYS_AUCTION_GOODS_LIST>) {
    const now = Date.now();

    let reqOpTime =
      now - this.auctionStat.lastReqOpTime[this.auctionStat.reqRetCount];
    if (isNaN(this.auctionStat.lastReqOpTime[this.auctionStat.reqRetCount]))
      // 已经发出足够多次的竞价请求了
      return;

    reqOpTime =
      now - this.auctionStat.lastReqOpTime[this.auctionStat.reqRetCount];
    if (reqOpTime > this.auctionStat.statObj.reqMaxTime)
      this.auctionStat.statObj.reqMaxTime = reqOpTime;

    ++this.auctionStat.reqRetCount;
    ++this.auctionStat.statObj.reqRetCount;
    this.auctionStat.statObj.endTime = now;

    // 发起购买请求
    const i_offset = Math.floor(Math.random() * info.count);
    for (let i = 0; i < info.count; ++i) {
      let key = i + i_offset;
      if (key >= info.count) key -= info.count;

      // 请求竞价商品
      this.auctionStat.lastBidOpTime[this.auctionStat.bidCount] = now;
      ++this.auctionStat.statObj.bidCount;
      ++this.auctionStat.bidCount;
      this.sendCmd(no.CMD_SYS_AUCTION_BID_GOODS, {
        goods_gid: info.goodsList[key].gid,
        bid_price: Math.floor(
          info.goodsList[key].price * 1.05 * (1 + Math.random() / 10),
        ),
        price: info.goodsList[key].price,
      });

      break;
    }
  }

  // 收到刷新拍卖商品的数据
  onSysAuctionGoodsUpdate(_info: MessageData<no.MSG_SYS_AUCTION_UPDATE_GOODS>) {
    const now = Date.now();
    let reqOpTime;

    reqOpTime =
      now - this.auctionStat.lastBidOpTime[this.auctionStat.bidRetCount];
    if (isNaN(this.auctionStat.lastBidOpTime[this.auctionStat.bidRetCount]))
      // 已经受到了足够多的结果
      return;

    reqOpTime =
      now - this.auctionStat.lastBidOpTime[this.auctionStat.bidRetCount];
    if (reqOpTime > this.auctionStat.statObj.bidMaxTime)
      this.auctionStat.statObj.bidMaxTime = reqOpTime;

    ++this.auctionStat.bidRetCount;
    ++this.auctionStat.statObj.bidRetCount;
    this.auctionStat.statObj.endTime = now;
  }

  onNotifyMiscEx(data: MessageData<no.MSG_NOTIFY_MISC_EX>) {
    switch (data.msg) {
      case '你花费了#c40FF40500000#n文钱#n寄售了自己的角色。':
        this.collectTradingStat('sellRole', true);
        break;
    }
  }

  onDialogOk(data: MessageData<no.MSG_DIALOG_OK>) {
    switch (data.msg) {
      case '暂无搜索结果，请稍后再试。':
        this.collectStallStat('searchGoods', false);
        this.collectGoldStallStat('searchGoods', false);
        break;

      case '摊位信息有变动，请重新操作。':
        this.collectStallStat('removeGoods', false);
        this.collectGoldStallStat('removeGoods', false);
        break;

      case '购买成功!':
        this.collectStallStat('buyGoods', true);
        this.collectGoldStallStat('buyGoods', true);
        break;

      case '当前商品已卖出，请选择其他商品。':
        this.collectStallStat('buyGoods', false);
        this.collectGoldStallStat('buyGoods', false);
        break;

      case '帐户余额为0，提款失败。':
      case '身上金钱已达上限，提款失败！':
      case '身上金元宝已达上限，提款失败！':
      case '提款后身上金钱将超出上限，提款失败！':
      case '提款后身上金元宝将超出上限，提款失败！':
        this.collectStallStat('takeCash', false);
        this.collectGoldStallStat('takeCash', false);
        break;

      case '上一次操作未完成，请稍后再试。':
        this.collectStallStat('putAwayGoods', false);
        this.collectStallStat('removeGoods', false);
        this.collectGoldStallStat('putAwayGoods', false);
        this.collectGoldStallStat('removeGoods', false);
        break;

      default:
        break;
    }

    if (data.msg == '你已成功取回角色#Y' + this.data.name + '#n。') {
      this.collectTradingStat('cancelRole', true);
      return;
    }
  }

  // 充值元宝
  rechargeGoldCoin() {
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: 30015,
      para1: '1',
      para2: '',
    });
  }

  onChargeInfo(info: MessageData<no.MSG_CHARGE_INFO>) {
    console.log('Recv charge info : ' + info.order_id);

    // TODO 不允许发送 HTTP 请求
    // TODO 考虑发送给服务器，有服务器实现 http 请求
  }

  // 收到general消息
  onGeneralNotify(info: MessageData<no.MSG_GENERAL_NOTIFY>) {
    let tempObj;

    switch (info.notify) {
      case GEN_NO.NOTIFY_OPEN_CONFIRM_DLG:
        // 确认请求
        this.sendCmd(no.CMD_CONFIRM_RESULT, { result: '1' });
        break;

      case GEN_NO.NOTIFY_FETCH_BONUS:
        // 领取奖励
        this.sendCmd(no.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_BONUS,
          para1: info.para,
          para2: '',
        });
        break;

      case GEN_NO.NOTIFY_OPEN_DLG:
        // 打开界面
        if (info.para == 'DonateDlgDlg') {
          // 乐善施捐助
          this.sendCmd(no.CMD_SHIMEN_TASK_DONATE, {
            money: 1500 + Math.random() * 500,
          });
        } else if ((tempObj = /^PetAttribDlg=(\d+):combat/g.exec(info.para))) {
          // 选择宠物出战
          this.sendCmd(no.CMD_SELECT_CURRENT_PET, {
            id: Number(tempObj[1]),
            pet_status: 1,
          });
        }
        break;

      default:
        break;
    }
  }

  onConfirmDlg(_info: MessageData<no.MSG_CONFIRM_DLG>) {
    // 确认请求
    this.sendCmd(no.CMD_CONFIRM_RESULT, {
      result: '1',
    });
  }

  // 收到播放剧本
  onPlayScenariod(_info: MessageData<no.MSG_PLAY_SCENARIOD>) {
    // 直接跳过
    this.sendCmd(no.CMD_OPER_SCENARIOD, {
      id: this.data.id,
      type: 1,
      para: '',
    });
  }

  // 对象出现
  onAppear(info: MessageData<no.MSG_APPEAR>) {
    if (info.id == this.data.id)
      // 自己不管
      return;

    if (
      info.type == CONSTANT.OBJECT_TYPE.MONSTER ||
      info.type == CONSTANT.OBJECT_TYPE.NPC ||
      info.type == CONSTANT.OBJECT_TYPE.SPECIAL_NPC ||
      info.type == CONSTANT.OBJECT_TYPE.GATHER
    ) {
      this.appearData[info.id] = info;
    } else if (info.type == CONSTANT.OBJECT_TYPE.CHAR) {
      // 其他玩家，如果是队员则需要跟随队长移动
      this.teamMemberMove(info);
    }
  }

  // 对象消失
  onDisAppear(info: MessageData<no.MSG_DISAPPEAR>) {
    if (info.id == this.data.id)
      // 自己不管
      return;

    if (
      info.type == CONSTANT.OBJECT_TYPE.MONSTER ||
      info.type == CONSTANT.OBJECT_TYPE.NPC ||
      info.type == CONSTANT.OBJECT_TYPE.SPECIAL_NPC ||
      info.type == CONSTANT.OBJECT_TYPE.GATHER
    ) {
      delete this.appearData[info.id];
    }
  }

  // NPC 菜单
  onMenuList(info: MessageData<no.MSG_MENU_LIST>) {
    if (null == info.content) return;

    const { autoWalk, instruction } = this.parent.modules;

    const menuList = mgr.parseMenu(info.content);

    if (autoWalk.onMenuList(info.id, menuList)) return;

    if (instruction.onMenuList(info.id, menuList)) return;

    // 关闭 NPC 对话框
    this.sendCmd(no.CMD_CLOSE_MENU, { id: info.id });
  }

  // 选择 NPC 菜单
  onTaskPrompt(info: MessageData<no.MSG_TASK_PROMPT>) {
    for (const taskType in info) {
      const val = info[taskType];
      if (!val.task_prompt || val.task_prompt.length <= 0) {
        // 移除任务
        delete this.taskData[taskType];
        continue;
      }

      this.taskData[taskType] = val;
    }

    this.onTaskPromptEx(info);
  }

  // 触发任务自动寻路
  onTaskPromptEx(data: MessageData<no.MSG_TASK_PROMPT>) {
    const { instruction } = this.parent.modules;

    if (instruction.onTaskPrompt(data))
      // 主线
      return;
  }

  // 新手指引
  onPlayInstruction(info: MessageData<no.MSG_PLAY_INSTRUCTION>) {
    const { instruction } = this.parent.modules;
    switch (info.guideId) {
      case CONSTANT.GUIDE_ID.AUTO_FIGHT:
        this.sendAutoFight(true);
        break;

      case CONSTANT.GUIDE_ID.EQUIP_WEAPON:
      case CONSTANT.GUIDE_ID.APPLY_XLCHI:
      case CONSTANT.GUIDE_ID.LEARN_PHY_SKIL:
      case CONSTANT.GUIDE_ID.SUMMON_GUARD:
        instruction.onTaskPrompt(this.taskData);
        break;

      default:
        break;
    }

    // 结束指引
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTICE_OVER_INSTRUCTION,
      para1: '' + info.guideId,
      para2: '',
    });
  }

  // NPC 商店列表
  onGoodsList(info: MessageData<no.MSG_GOODS_LIST>) {
    const { instruction } = this.parent.modules;
    instruction.onGoodsList(info);
  }

  // NPC 野生宠物商店列表
  onOpenExchangeShop(info: MessageData<no.MSG_OPEN_EXCHANGE_SHOP>) {
    const { instruction } = this.parent.modules;
    instruction.onOpenExchangeShop(info);
  }

  // 要求提交宠物
  onSubmitPet(info: MessageData<no.MSG_SUBMIT_PET>) {
    for (const id in this.pets) {
      if (this.pets[id].raw_name == info.petName && this.pets[id].rank == 1) {
        // 直接提交
        this.sendCmd(no.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_SUBMIT_PET,
          para1: '' + id,
          para2: '',
        });
        return;
      }
    }
  }

  // 会员信息
  onInsiderInfo(info: MessageData<no.MSG_INSIDER_INFO>) {
    this.data.insider_type = info.vipType;
  }

  // 组队信息
  onUpdateTeamList(info: MessageData<no.MSG_UPDATE_TEAM_LIST>) {
    this.teamData = info.members;
    this.teamMatchData.lastTime = os.uptime();
  }

  // 队伍匹配信息
  onMatchTeamState(info: MessageData<no.MSG_MATCH_TEAM_STATE>) {
    this.teamMatchData.state = info.state;
    this.teamMatchData.type = info.type ? info.type : 0;
    this.teamMatchData.lastTime = os.uptime();
  }

  // 帮派列表
  onPartyListEx(info: MessageData<no.MSG_PARTY_LIST_EX>) {
    if (this.data['party/name'])
      // 已经有帮派了
      return;

    if (info.count <= 0) {
      //自己创建帮派
      this.sendCmd(no.CMD_CREATE_PARTY, {
        name: this.data.name,
        announce: this.data.name,
      });
    } else {
      // 加入其中一个帮派
      const index = Math.floor(Math.random() * info.count);
      const party = info.partiesInfo[index];

      this.sendCmd(no.CMD_REQUEST_JOIN, {
        peer_name: party.partyName,
        id: 0,
        ask_type: 'party_remote',
      });
    }
  }

  // 线路列表
  onRequestServerStatus(info: MessageData<no.MSG_REQUEST_SERVER_STATUS>) {
    if (info.size <= 0) return;

    let index = Math.floor(info.size * Math.random());
    if (info.list[index] == this.data.serverName) {
      if (info.size == 1)
        // 只有一条线
        return;

      ++index;
      if (info.size == index) index = 0;
    }

    this.sendCmd(no.CMD_SWITCH_SERVER, {
      serverName: info.list[index],
    });
  }

  // 老君查岗
  onNotifySecurityCode(info: MessageData<no.MSG_NOTIFY_SECURITY_CODE>) {
    this.securityAnswer =
      info.choices[Math.floor(Math.random() * info.choices.length)];

    if (this.securityTimer) {
      this.clearTimeout(this.securityTimer);
      this.securityTimer = null;
    }

    this.securityTimer = this.setTimeout(() => {
      this.sendCmd(no.CMD_ANSWER_SECURITY_CODE, {
        answer: this.securityAnswer,
      });
    }, 6000);
  }

  // 选择 NPC 菜单
  selectMenuItem(data: SendData<no.CMD_SELECT_MENU_ITEM>) {
    this.sendCmd(no.CMD_SELECT_MENU_ITEM, data);
  }

  // 出售角色
  tradingSellRole(statObj: any) {
    const now = Date.now();

    // 初始化统计信息
    this.tradingStat.sellRole = {
      statObj: statObj, // 外部统计对象
      lastReqOpTime: now, // 请求数据最后操作时间
    };

    ++statObj.opCount;

    this.sendCmd(no.CMD_TRADING_SELL_ROLE, { price: 1000, appointee: '' });
  }

  // 取消出售角色
  tradingCancelRole(statObj: any) {
    const now = Date.now();

    // 初始化统计信息
    this.tradingStat.cancelRole = {
      statObj: statObj, // 外部统计对象
      lastReqOpTime: now, // 请求数据最后操作时间
    };

    ++statObj.opCount;

    this.sendCmd(no.CMD_TRADING_CANCEL_ROLE, { gid: this.data.gid });
  }

  // 购买角色
  tradingBuyRole(statObj: any, orderNo: string) {
    const now = Date.now();

    // 初始化统计信息
    this.tradingStat.buyRole = {
      statObj: statObj, // 外部统计对象
      lastReqOpTime: now, // 请求数据最后操作时间
    };

    ++statObj.opCount;

    this.tradingBuyRoleByWeb(orderNo);
  }

  // 购买角色是由平台发起的，所以调用平台的测试接口
  tradingBuyRoleByWeb(orderNo: string) {
    console.log('Recv buy role request : ' + orderNo);

    // TODO 考虑发送给服务器，有服务器实现 http 请求
  }

  // 收到聊天消息
  onMessageEx(msgData: MessageData<no.MSG_MESSAGE_EX>) {
    const { worldTeam } = this.parent.clusterContext;

    if (msgData.msg == 'testSendAndRecv') {
      if (this.debugSendAndRecvTimes >= this.debugSendAndRecvMaxTimes) {
        const interval = process.uptime() - this.start_ti;
        this.logger.info(
          `sendAndRecvTimes: ${this.debugSendAndRecvMaxTimes} interval:${interval}`,
        );
        this.start_ti = 0;
        this.debugSendAndRecvTimes = 0;
        this.debugSendAndRecvMaxTimes = 0;
        return;
      }

      this.debugSendAndRecvTimes++;
      this.sendCmd(no.CMD_CHAT_EX, {
        channel: 1,
        comp: 0,
        org_len: 'testSendAndRecv'.length,
        msg: 'testSendAndRecv',
        // item_ids: {},
        duration: 0,
        url: '',
      });
    }

    const flag = worldTeam.some(function (element) {
      return msgData.msg.includes(element);
    });

    if (worldTeam.includes(msgData.msg) || flag) {
      if (this.data.level >= 70) {
        //随机
        const random = Math.floor(Math.random() * 100) + 1;
        //总数20，挑 10个
        //2分之1的 概率申请
        if (random > 80) {
          this.sendCmd(no.CMD_REQUEST_JOIN, {
            peer_name: msgData.name,
            id: msgData.id,
            ask_type: 'request_join',
          });
        }
      }

      // for (const key in clients) {
      //   const client = clients[key];
      //   if (client.me.data.level >= 70) {
      //     //随机
      //     const random = getRandomInt(1, cfg.users_end);
      //     //总数20，挑 10个
      //     //2分之1的 概率申请
      //     if (random < 10) {
      //       client.me.sendCmd('CMD_REQUEST_JOIN', {
      //         peer_name: msgData.name,
      //         id: msgData.id,
      //         ask_type: 'request_join',
      //       });
      //     }
      //   }
      // }
    }
  }

  startSendRecvTest(num: number) {
    this.debugSendAndRecvTimes = 1;
    this.debugSendAndRecvMaxTimes = num;
    this.start_ti = process.uptime();
    this.sendCmd(no.CMD_CHAT_EX, {
      channel: 1,
      comp: 0,
      org_len: 'testSendAndRecv'.length,
      msg: 'testSendAndRecv',
      // item_ids: {},
      duration: 0,
      url: '',
    });
  }

  // 当前人领取邮件
  receiveCurrentMail(type: string) {
    for (const allMailInfoElement of this.allMailInfo) {
      if (allMailInfoElement.title === type) {
        this.receiveMailAtta(allMailInfoElement.id);
      }
    }
  }

  receiveMailAtta(mailId: string) {
    this.sendCmd(no.CMD_MAILBOX_OPERATE, {
      type: 0,
      mailId,
      operate: 0,
    });

    this.sendCmd(no.CMD_MAILBOX_OPERATE, {
      type: 0,
      mailId,
      operate: 1,
    });
  }

  // 购买会员
  buyVip(type: number) {
    this.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_BUY_INSIDER,
      para1: type + '',
      para2: '',
    });
  }

  //去降妖
  GoXiangYao(_type?: unknown) {
    const { instruction } = this.parent.modules;
    instruction.setType('xiangyao');
  }

  /** 获取金元宝交易下架的商品gid */
  getGoldStallRemovePos(index: number) {
    let total;

    if (isNaN((total = this.goldStallInfo.stallTotalNum))) {
      // 还没有数据，请求之
      this.sendCmd(no.CMD_GOLD_STALL_OPEN_MY, {});

      return -1;
    }

    for (let i = index; i <= total; ++i) {
      if (this.goldStallInfo.items[i] != undefined)
        // 找到啦
        return i;
    }

    return 0;
  }

  /** 获取金元宝交易的空位置 */
  getGoldStallIdlePos() {
    let total;

    if (isNaN((total = this.goldStallInfo.stallTotalNum))) {
      // 还没有数据，请求之
      this.sendCmd(no.CMD_GOLD_STALL_OPEN_MY, {});

      return -1;
    }

    for (let i = 1; i <= total; ++i) {
      if (this.goldStallInfo.items[i] == undefined)
        // 找到啦
        return i;
    }

    // 已满
    return 0;
  }

  // 收集摆摊统计信息
  collectStallStat(type: string, isOk: boolean) {
    let stat, costTime;

    const now = os.uptime();

    if ('buyGoods' == type || 'reqGoods' == type) {
      if ('buyGoods' != this.stallStat.type)
        // 已经变换类型了
        return;

      stat = this.stallStat.buyGoods;

      if (!(stat instanceof Object)) return;

      if ('buyGoods' == type && stat.lastBuyOpTime > 0) {
        // 购买返回
        if (isOk) ++stat.statObj.buyOkCount;

        stat.statObj.endTime = now;

        costTime = now - stat.lastBuyOpTime;
        if (costTime > stat.statObj.buyMaxTime)
          stat.statObj.buyMaxTime = costTime;

        stat.lastBuyOpTime = 0;
      }

      if ('reqGoods' == type && stat.lastReqOpTime > 0) {
        // 查询返回
        if (isOk) ++stat.statObj.reqOkCount;

        stat.statObj.endTime = now;

        costTime = now - stat.lastReqOpTime;
        if (costTime > stat.statObj.reqMaxTime)
          stat.statObj.reqMaxTime = costTime;

        stat.lastReqOpTime = 0;
      }

      return;
    } else {
      if (type != this.stallStat.type)
        // 已经变换类型了
        return;

      stat = this.stallStat[type];

      if (!(stat instanceof Object)) return;

      if (stat.lastOpTime > 0) {
        if (isOk) ++stat.statObj.okCount;

        stat.statObj.endTime = now;

        costTime = now - stat.lastOpTime;

        if (costTime > stat.statObj.maxTime) stat.statObj.maxTime = costTime;

        stat.lastOpTime = 0;
      }
    }
  }

  /** 收集聚宝斋相关信息 */
  collectTradingStat(type: string, isOk: boolean) {
    let stat, costTime;

    const now = Date.now();

    if ('sellRole' === type || 'cancelRole' === type) {
      if ('sellRole' === type) stat = this.tradingStat.sellRole;
      else if ('cancelRole' === type) stat = this.tradingStat.cancelRole;

      if (!stat) return;

      costTime = now - stat.lastReqOpTime;

      if (isOk) {
        ++stat.statObj.okCount;

        const sec = Math.floor(costTime / 1000) + 1;
        if (stat.statObj.secondOpStat[sec]) {
          ++stat.statObj.secondOpStat[sec];
        } else {
          stat.statObj.secondOpStat[sec] = 1;
        }
      }

      if (costTime > stat.statObj.maxCostTime)
        stat.statObj.maxCostTime = costTime;
      stat.lastReqOpTime = 0;

      stat.statObj.endTime = now;
      stat.statObj.useRealTime = stat.statObj.endTime - stat.statObj.startTime;
      stat.statObj.totalCostTime += costTime;
      return;
    }
  }

  /** 收集摆摊统计信息 */
  collectGoldStallStat(type: string, isOk: boolean) {
    let stat, costTime;

    const now = os.uptime();

    if ('buyGoods' === type || 'reqGoods' === type) {
      if ('buyGoods' !== this.goldStallStat.type)
        // 已经变换类型了
        return;

      stat = this.goldStallStat.buyGoods;

      if (!(stat instanceof Object)) return;

      if ('buyGoods' == type && stat.lastBuyOpTime > 0) {
        // 购买返回
        if (isOk) ++stat.statObj.buyOkCount;

        stat.statObj.endTime = now;

        costTime = now - stat.lastBuyOpTime;
        if (costTime > stat.statObj.buyMaxTime)
          stat.statObj.buyMaxTime = costTime;

        stat.lastBuyOpTime = 0;
      }

      if ('reqGoods' == type && stat.lastReqOpTime > 0) {
        // 查询返回
        if (isOk) ++stat.statObj.reqOkCount;

        stat.statObj.endTime = now;

        costTime = now - stat.lastReqOpTime;
        if (costTime > stat.statObj.reqMaxTime)
          stat.statObj.reqMaxTime = costTime;

        stat.lastReqOpTime = 0;
      }

      return;
    } else {
      if (type != this.goldStallStat.type)
        // 已经变换类型了
        return;

      stat = this.goldStallStat[type];

      if (!(stat instanceof Object)) return;

      if (stat.lastOpTime > 0) {
        if (isOk) ++stat.statObj.okCount;

        stat.statObj.endTime = now;

        costTime = now - stat.lastOpTime;

        if (costTime > stat.statObj.maxTime) stat.statObj.maxTime = costTime;

        stat.lastOpTime = 0;
      }
    }
  }
}
