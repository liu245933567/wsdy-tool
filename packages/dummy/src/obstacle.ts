import fs from 'node:fs';
import zlib from 'node:zlib';
import { parseString } from 'xml2js';

import type { TmxInfoParsed } from './types';
import { CONSTANT } from './constant';

const TRUE = true;
const FALSE = false;
const NULL = null;

function pad(num: number, n: number) {
  const str = '' + num;
  const length = str.length;
  return Array(n > length ? n - length + 1 : 0).join('0') + num;
}

function assert(flag: boolean, err: string) {
  if (!flag) {
    throw new Error(err);
  }
}

function Point(x: number, y: number) {
  return { x: x, y: y };
}

// 记录障碍点的标记为 4 个位，若 4 个位都为 0 则为非障碍点
function getObstacleFlag(data: Buffer, i: number, j: number) {
  for (; i <= j; i++) {
    if (data[i] > 0) {
      return 1;
    }
  }

  return 0;
}

interface TmxInfo {
  data: Buffer;
  mapSize: {
    width: number;
    height: number;
  };
  contentSize: {
    width: number;
    height: number;
  };
}

/** 搜索范围的半径大小 */
const SEARCHWIDTH = 400;
/** 搜索范围的半径大小 */
const SEARCHHEIGHT = 400;
/** 未用 */
const STATE_EMPTY = 0;
/** 已加入列表 */
const STATE_ADDED = 1;
/** 已走过 */
const STATE_PASSED = 2;

/** 下一步可走位置的最大数量 */
const MAX_NEXT_POS_COUNT = 1000;
/** 路径关键点最大数量 */
const MAX_POS_LIST_COUNT = 1000;
/** 存每一张地图对应的信息 */
const tmxInfos: Record<string, TmxInfo> = {};
/** 存每一张地图对应的障碍点信息 */
const pGrids: Record<string, number[]> = {};

interface Pos {
  x: number;
  y: number;
}

/** 位置信息 */
const m_pInfo: Record<
  number,
  {
    fValue: number;
    state: number;
    fCurValue?: number;
    lastPos?: Pos;
  }
> = {};
/** 路径 */
const m_pPath: Record<number, Pos> = {};
/** 下一步可走的位置 */
const m_pNextPosList: Pos[] = [];
/** 行走路径 */
const m_pPathInfo: Record<
  number,
  {
    pos: Pos;
    fLen: number;
  }
> = {};

/**
 * 障碍点解析
 */
export class Obstacle {
  /** 行数 */
  m_nRow = 0;
  /** 列数 */
  m_nColumn = 0;
  /** 记录障碍信息（1表示障碍，0表示非障碍） */
  m_pGrids: number[] = [];
  /** 下一步可走的位置的数量 */
  m_dwNextPosCount = 0;
  /** 搜索时间 */
  m_fFindTime = 0;
  /** 行走路径 */
  //   m_pPathInfo = null;
  /** 是否显示障碍信息 */
  m_bShow = false;
  /** 起始位置 */
  m_startPos = { x: 0, y: 0 };
  /** 当前位置 */
  m_curPos = { x: 0, y: 0 };
  /** 目标位置 */
  m_endPos = { x: 0, y: 0 };
  /** 距离目标最近的位置 */
  m_bestPos = { x: 0, y: 0 };
  /** 与目标最近的距离 */
  m_fBestValue = 0;

  tmxDir: string;

  curMapId = 0;

  constructor(props: { tmxDir: string }) {
    this.tmxDir = props.tmxDir;
  }

  genMapInfo(mapId: number, info: TmxInfoParsed) {
    let i = 0;
    for (i = 0; i < info.map.layer.length; ++i) {
      if (info.map.layer[i].$.name == 'obstacle') break;
    }

    if (i == info.map.layer.length) {
      console.log('Not found obstacle info');
      return;
    }

    if (!info.map.$.width || !info.map.$.tilewidth) {
      console.log('Not found size info');
      return;
    }

    const mapSize = { width: info.map.$.width, height: info.map.$.height };
    const contentSize = {
      width: info.map.$.width * info.map.$.tilewidth,
      height: info.map.$.height * info.map.$.tileheight,
    };

    const data = Buffer.from(info.map.layer[i].data[0]._, 'base64');
    if (info.map.layer[i].data[0].$.compression === 'zlib') {
      zlib.unzip(data, (err, buf) => {
        if (err) {
          console.log(err);
          return;
        }

        this.setMapInfo(mapId, {
          data: buf,
          mapSize: mapSize,
          contentSize: contentSize,
        });
      });
      return;
    }

    this.setMapInfo(mapId, {
      data: data,
      mapSize: mapSize,
      contentSize: contentSize,
    });
  }

  readMapFile(mapId: number) {
    try {
      const fileName = `${this.tmxDir}/${pad(mapId, 5)}.tmx`;
      const data = fs.readFileSync(fileName);

      parseString(data.toString(), (err, ret) => {
        if (err) {
          console.log(err);
        } else {
          this.genMapInfo(mapId, ret);
        }
      });
    } catch (error) {
      console.log(error);
    }
  }

  changeMap(mapId: number) {
    this.curMapId = mapId;
    if (tmxInfos[mapId]) {
      this.setMapInfo(mapId, tmxInfos[mapId]);
    } else {
      this.readMapFile(mapId);
    }
  }

  setMapInfo(mapId: number, tmxInfo: TmxInfo) {
    tmxInfos[mapId] = tmxInfo;

    if (this.curMapId != mapId) {
      return;
    }

    const size = tmxInfo.contentSize;
    const obstacle = tmxInfo.data;
    const mapSize = tmxInfo.mapSize;
    if (obstacle == null) return false;

    this.m_nRow = Math.floor(
      (size.height + CONSTANT.PANE_HEIGHT - 1) / CONSTANT.PANE_HEIGHT,
    ); // 行
    this.m_nColumn = Math.floor(
      (size.width + CONSTANT.PANE_WIDTH - 1) / CONSTANT.PANE_WIDTH,
    ); // 列

    this.m_fFindTime = 0;

    // 记录行
    if (pGrids[mapId]) {
      this.m_pGrids = pGrids[mapId];
    } else {
      const grids: number[] = [];

      for (let i = 0; i < this.m_nRow * this.m_nColumn; i++) {
        grids[i] = 0;
      }

      for (let y = 0; y < this.m_nRow; y++) {
        // 记录列
        for (let x = 0; x < this.m_nColumn; x++) {
          grids[y * this.m_nColumn + x] = getObstacleFlag(
            obstacle,
            (x + y * mapSize.width) * 4,
            (x + y * mapSize.width) * 4 + 3,
          );
        }
      }

      pGrids[mapId] = grids;
      this.m_pGrids = grids;
    }

    return true;
  }

  FindPath(startX: number, startY: number, endX: number, endY: number) {
    try {
      if (!tmxInfos[this.curMapId]) {
        return;
      }

      const nPosCount = this.GetPath(
        Point(startX, startY),
        Point(endX, endY),
        m_pPathInfo,
      );

      if (nPosCount >= MAX_POS_LIST_COUNT) return;

      const pMap = Array.from({ length: nPosCount }, (_, i) => ({
        [`x${i}`]: Math.floor(m_pPathInfo[i].pos.x),
        [`y${i}`]: Math.floor(m_pPathInfo[i].pos.y),
        [`len${i}`]: Math.floor(m_pPathInfo[i].fLen),
      }));

      return pMap;
    } catch (error) {
      console.log(error);
    }
  }

  /** 寻路 */
  GetPath(
    startPos: Pos,
    endPos: Pos,
    pPath: Record<
      number,
      {
        pos: Pos;
        fLen: number;
      }
    >,
  ) {
    let i, j, m, n;

    if (this.m_pGrids == NULL) return 0;

    // 如果前后两次所在的是同一点，则不寻路
    if (startPos.x == endPos.x && startPos.y == endPos.y) return 0;

    // 对起始点进行限制
    // 计算起始位置
    this.m_startPos.x = Math.floor(startPos.x / CONSTANT.PANE_WIDTH);
    this.m_startPos.y = Math.floor(startPos.y / CONSTANT.PANE_HEIGHT);

    // 调用者应该保证起点坐标正确
    assert(
      this.m_startPos.x >= 0 && this.m_startPos.x < this.m_nColumn,
      '起点坐标错误, map_id:' + this.curMapId,
    );
    assert(
      this.m_startPos.y >= 0 && this.m_startPos.y < this.m_nRow,
      '起点坐标错误, map_id:' + this.curMapId,
    );
    if (
      this.m_startPos.x < 0 ||
      this.m_startPos.x >= this.m_nColumn ||
      this.m_startPos.y < 0 ||
      this.m_startPos.y >= this.m_nRow
    ) {
      return 0;
    }

    if (this.IsObstacle(this.m_startPos.x, this.m_startPos.y)) {
      // 起始点不能为障碍
      console.log('IsObstacle');
      return 0;
    }

    // 对起始点进行限制
    // 计算起始位置
    this.m_endPos.x = Math.floor(endPos.x / CONSTANT.PANE_WIDTH);
    this.m_endPos.y = Math.floor(endPos.y / CONSTANT.PANE_HEIGHT);

    // 调用者应该保证起点坐标正确
    // 判断终点
    if (
      this.m_endPos.x < 0 ||
      this.m_endPos.x >= this.m_nColumn ||
      this.m_endPos.y < 0 ||
      this.m_endPos.y >= this.m_nRow
    ) {
      return 0;
    }

    // 清除位置信息
    for (i = 0; i < this.m_nRow * this.m_nColumn; i++) {
      m_pInfo[i] = {
        fValue: 0x7fffffff,
        state: STATE_EMPTY,
      };
    }

    // 初始化
    this.m_curPos.x = this.m_startPos.x;
    this.m_curPos.y = this.m_startPos.y;
    m_pNextPosList[0] = this.m_curPos;
    this.m_bestPos = this.m_curPos;
    this.m_dwNextPosCount = 1;
    m_pInfo[this.m_curPos.y * this.m_nColumn + this.m_curPos.x].fCurValue = 0.0;
    this.m_fBestValue = this.Evaluate(this.m_curPos, this.m_endPos);

    while (
      !(
        this.m_curPos.x == this.m_endPos.x && this.m_curPos.y == this.m_endPos.y
      )
    ) {
      // 生成下一步可走的位置
      this.GenNextPos();

      // 调整下一步顺序
      this.AdjustNextPos();

      if (this.m_dwNextPosCount == 0) {
        // 无法走到目标位置
        this.m_curPos = this.m_bestPos;
        break;
      }

      // 设置下一个位置
      this.m_curPos = m_pNextPosList[this.m_dwNextPosCount - 1];

      if (this.Evaluate(this.m_curPos, this.m_endPos) < this.m_fBestValue) {
        // 更新与目标位置的最短距离
        this.m_fBestValue = this.Evaluate(this.m_curPos, this.m_endPos);

        // 更新最近位置
        this.m_bestPos = this.m_curPos;
      }
    }

    let tempPos;
    n = 0;

    // 取得路径关键点（逆序）
    while (
      !(
        this.m_curPos.x === this.m_startPos.x &&
        this.m_curPos.y === this.m_startPos.y
      )
    ) {
      m_pPath[n++] = this.m_curPos;
      this.m_curPos =
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        m_pInfo[this.m_curPos.y * this.m_nColumn + this.m_curPos.x].lastPos!;
    }

    m_pPath[n++] = this.m_startPos;

    // 调整为顺序
    for (i = 0; i < Math.floor(n / 2); i++) {
      tempPos = m_pPath[i];
      m_pPath[i] = m_pPath[n - 1 - i];
      m_pPath[n - 1 - i] = tempPos;
    }

    // 转化为像素
    m_pPath[0].x = Math.floor(startPos.x);
    m_pPath[0].y = Math.floor(startPos.y);

    for (i = 1; i < n; i++) {
      m_pPath[i].x =
        m_pPath[i].x * CONSTANT.PANE_WIDTH + CONSTANT.PANE_WIDTH / 2;
      m_pPath[i].y =
        m_pPath[i].y * CONSTANT.PANE_HEIGHT + CONSTANT.PANE_HEIGHT / 2;
    }

    // 调整路径
    j = 0;
    m = 0;
    while (j < n - 1) {
      /*   for (i = n - 1; i > j; i--)
          {
              if (this.CanMove(m_pPath[i], m_pPath[j]))
              {
                  j = i;
                  m_pPath[m++] = m_pPath[i];
                  break;
              }
          }*/
      j = j + 1;
      m_pPath[m++] = m_pPath[j];
    }

    pPath[0] = {
      pos: startPos,
      fLen: 0.0,
    };

    // 计算路程
    let dx: number, dy: number;
    for (i = 0; i < m; i++) {
      const curx = m_pPath[i].x;
      const cury = m_pPath[i].y;
      const beforex = pPath[i].pos.x;
      const beforey = pPath[i].pos.y;

      dx = curx - beforex;
      dy = cury - beforey;

      pPath[i + 1] = {
        pos: {
          x: curx,
          y: cury,
        },
        fLen: pPath[i].fLen + Math.sqrt(dx * dx + dy * dy),
      };
    }

    // 同一格
    if (
      this.m_startPos.x == this.m_endPos.x &&
      this.m_startPos.y == this.m_endPos.y
    ) {
      pPath[1].pos = endPos;
      dx = pPath[1].pos.x - pPath[0].pos.x;
      dy = pPath[1].pos.y - pPath[0].pos.y;
      pPath[1].fLen = Math.sqrt(dx * dx + dy * dy);
      m = 1;
    }

    return m + 1;
  }

  /** 生成下一步走法，只生成相邻的 8 个位置，走过的位置不再生成 */
  GenNextPos() {
    let left = 0,
      right = 0,
      top = 0,
      bottom = 0;

    // 删除已走过位置
    this.m_dwNextPosCount--;

    // 已走过位置不能再走
    m_pInfo[
      m_pNextPosList[this.m_dwNextPosCount].y * this.m_nColumn +
        m_pNextPosList[this.m_dwNextPosCount].x
    ].state = STATE_PASSED;

    // 寻路的范围(以人物当前位置为中心进行确定)
    left = this.m_startPos.x - SEARCHWIDTH;
    right = this.m_startPos.x + SEARCHWIDTH;
    top = this.m_startPos.y - SEARCHHEIGHT;
    bottom = this.m_startPos.y + SEARCHHEIGHT;

    if (left < 0) {
      // 在屏幕偏左，调整位置
      left = 0;
      right = 2 * SEARCHWIDTH;
    }

    if (right >= this.m_nColumn) {
      // 在屏幕偏右，调整位置
      left = this.m_nColumn - 2 * SEARCHWIDTH;
      right = this.m_nColumn - 1;

      // 最后约束左坐标避免超出范围
      if (left < 0) left = 0;
    }

    if (top < 0) {
      // 在屏幕偏上，调整位置
      top = 0;
      bottom = 2 * SEARCHHEIGHT;
    }

    if (bottom >= this.m_nRow) {
      // 在屏幕偏下，调整位置
      top = this.m_nRow - 2 * SEARCHHEIGHT;
      bottom = this.m_nRow - 1;

      // 最后约束上坐标避免超出范围
      if (top < 0) top = 0;
    }

    let nextPos = {
      x: this.m_curPos.x + 1,
      y: this.m_curPos.y,
    };
    if (
      nextPos.x < right &&
      this.m_pGrids[nextPos.y * this.m_nColumn + nextPos.x] == 0 &&
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].state != STATE_PASSED
    )
      // 右方可走
      this.AddPos(nextPos);

    nextPos = {
      x: this.m_curPos.x,
      y: this.m_curPos.y + 1,
    };
    if (
      nextPos.y < bottom &&
      this.m_pGrids[nextPos.y * this.m_nColumn + nextPos.x] == 0 &&
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].state != STATE_PASSED
    )
      // 下方可走
      this.AddPos(nextPos);

    nextPos = {
      x: this.m_curPos.x - 1,
      y: this.m_curPos.y,
    };
    if (
      nextPos.x >= left &&
      this.m_pGrids[nextPos.y * this.m_nColumn + nextPos.x] == 0 &&
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].state != STATE_PASSED
    )
      // 左方可走
      this.AddPos(nextPos);

    nextPos = {
      x: this.m_curPos.x,
      y: this.m_curPos.y - 1,
    };
    if (
      nextPos.y >= top &&
      this.m_pGrids[nextPos.y * this.m_nColumn + nextPos.x] == 0 &&
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].state != STATE_PASSED
    )
      // 上方可走
      this.AddPos(nextPos);
  }

  /**
   * 判断 pos1 是否可以直接到达 pos2
   * 直线上如果没有其它坐标，那么就认为可以直接到达
   * pos1、pos2的坐标必须保证正确，即在范围内
   */
  CanMove(poss1: Pos, poss2: Pos) {
    let delta: number, i: number, n: number;
    let pos;
    let bFlag;
    let bChange;
    let pos1 = { x: poss1.x, y: poss1.y };
    let pos2 = { x: poss2.x, y: poss2.y };

    // pos1 在 pos2 左边
    if (pos1.x > pos2.x) {
      pos = pos1;
      pos1 = pos2;
      pos2 = pos;
    }

    const dx = pos2.x - pos1.x;
    let dy = pos2.y - pos1.y;

    // dy 取绝对值
    if (dy < 0) {
      dy = -dy;
      bFlag = true;
    } else {
      bFlag = false;
    }

    if (dx >= dy) {
      delta = n = dx;
      pos = pos1;
      for (i = 0; i <= n; i++) {
        // 计算 delta
        if (delta < 0) {
          delta += 2 * (dx - dy);
          bChange = TRUE;
        } else {
          delta -= 2 * dy;
          bChange = FALSE;
        }

        if (bChange) {
          // y 改变
          if (!bFlag) pos.y++;
          else pos.y--;
        }

        if (this.InObstacle(pos.x, pos.y)) {
          // 有障碍
          return FALSE;
        }

        // 下一个位置
        pos.x++;
      }
    } else {
      delta = n = dy;
      if (!bFlag) pos = pos1;
      else pos = pos2;

      for (i = 0; i <= n; i++) {
        // 计算 delta
        if (delta < 0) {
          delta += 2 * (dy - dx);
          bChange = TRUE;
        } else {
          delta -= 2 * dx;
          bChange = FALSE;
        }

        if (bChange) {
          // y 改变
          if (!bFlag) pos.x++;
          else pos.x--;
        }

        if (this.InObstacle(pos.x, pos.y)) {
          // 有障碍
          return FALSE;
        }

        // 下一个位置
        pos.y++;
      }
    }

    // 无障碍
    return TRUE;
  }

  /** 将 nextPos 加入位置列表 */
  AddPos(nextPos: Pos) {
    // 计算从 curPos 到 nextPos 的路径信息
    const dx = nextPos.x - this.m_curPos.x;
    const dy = nextPos.y - this.m_curPos.y;
    const fCurValue =
      (m_pInfo[this.m_curPos.y * this.m_nColumn + this.m_curPos.x].fCurValue ??
        0) + Math.sqrt(dx * dx + dy * dy);
    const fValue = fCurValue + this.Evaluate(nextPos, this.m_endPos);

    if (fValue < m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].fValue) {
      // 从 curPos 到 nextPos 为经过 nextPos 的最短路径
      if (
        m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].state == STATE_EMPTY
      ) {
        // nextPos 未加入位置列表
        m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].state = STATE_ADDED;
        m_pNextPosList[this.m_dwNextPosCount++] = nextPos;

        assert(
          this.m_dwNextPosCount < MAX_NEXT_POS_COUNT,
          'this.m_dwNextPosCount >= MAX_NEXT_POS_COUNT',
        );
      }

      // 更新 nextPos 的位置信息
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].fCurValue = fCurValue;
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].fValue = fValue;
      m_pInfo[nextPos.y * this.m_nColumn + nextPos.x].lastPos = this.m_curPos;
    }
  }

  /** 对下一步的位置排序 */
  AdjustNextPos() {
    if (this.m_dwNextPosCount == 0) {
      // 没有下一步走法
      return;
    }

    // 最近的走法优先尝试
    for (let i = 0; i < this.m_dwNextPosCount - 1; i++) {
      if (
        m_pInfo[m_pNextPosList[i].y * this.m_nColumn + m_pNextPosList[i].x]
          .fValue <
        m_pInfo[
          m_pNextPosList[i + 1].y * this.m_nColumn + m_pNextPosList[i + 1].x
        ].fValue
      ) {
        // 交换
        const tempPos = m_pNextPosList[i];
        m_pNextPosList[i] = m_pNextPosList[i + 1];
        m_pNextPosList[i + 1] = tempPos;
      }
    }
  }

  /** 估计 pos1 与 pos2 的最短路径长度 */
  Evaluate(pos1: Pos, pos2: Pos) {
    // 理论最短路径
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  IsObstacle(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.m_nColumn || y >= this.m_nRow) {
      return true;
    }

    if (NULL == this.m_pGrids) {
      return false;
    }

    return this.m_pGrids[y * this.m_nColumn + x] != 0;
  }

  InObstacle(x: number, y: number) {
    return (
      this.m_pGrids[
        Math.floor(y / CONSTANT.PANE_HEIGHT) * this.m_nColumn +
          Math.floor(x / CONSTANT.PANE_WIDTH)
      ] != 0
    );
  }

  // 获取距离点(x, y)最近的非障碍点(xNew, yNew)
  // 成功时返回ture，失败时返回false
  // 思路：d从1开始，以1递增，每次检查以下四条线段所经过的位置是否存在非障碍点，如果有则返回true并回传该非障碍点即可
  //          线段(x-d, y), (x, y-d)
  //          线段(x, y-d), (x+d, y)
  //          线段(x+d, y), (x, y+d)
  //          线段(x, y+d), (x-d, y)
  //       d的最大值为点(x, y)到地图四条边框的距离的最大值
  // 获取距离点(x, y)最近的非障碍点(xNew, yNew)
  // 成功时返回ture，失败时返回false
  // 思路：d从1开始，以1递增，每次检查以下四条线段所经过的位置是否存在非障碍点，如果有则返回true并回传该非障碍点即可
  //          线段(x-d, y), (x, y-d)
  //          线段(x, y-d), (x+d, y)
  //          线段(x+d, y), (x, y+d)
  //          线段(x, y+d), (x-d, y)
  //       d的最大值为点(x, y)到地图四条边框的距离的最大值
  GetNearestPos(x: number, y: number) {
    let xNew = 0,
      yNew = 0;

    if (NULL == this.m_pGrids) return 0;

    if (x < 0 || y < 0 || x >= this.m_nColumn || y >= this.m_nRow) {
      // 超出范围，取中点
      x = this.m_nColumn / 2;
      y = this.m_nRow / 2;
      return 0;
    }

    if (!this.IsObstacle(x, y)) {
      // 点(x, y)为非障碍点
      xNew = x;
      yNew = y;
      return xNew * 1000 + yNew;
    }

    // 获取搜索的最大距离
    let dMax = x + 1;
    if (dMax < y + 1) dMax = y + 1;
    if (dMax < this.m_nColumn - x) dMax = this.m_nColumn - x;
    if (dMax < this.m_nRow - y) dMax = this.m_nRow - y;

    let d = 1; // 从距离为1的点开始搜索
    while (d < dMax) {
      let i = d;
      while (i > 0) {
        xNew = x - i;
        yNew = y - (d - i);

        if (xNew >= 0 && yNew >= 0 && !this.IsObstacle(xNew, yNew))
          // 点(xNew, yNew)为非障碍点
          return xNew * 1000 + yNew;

        --i;
      }

      while (i < d) {
        xNew = x + i;
        yNew = y - (d - i);

        if (xNew < this.m_nColumn && yNew >= 0 && !this.IsObstacle(xNew, yNew))
          // 点(xNew, yNew)为非障碍点
          return xNew * 1000 + yNew;

        ++i;
      }

      while (i > 0) {
        xNew = x + i;
        yNew = y + (d - i);

        if (
          xNew < this.m_nColumn &&
          yNew < this.m_nRow &&
          !this.IsObstacle(xNew, yNew)
        )
          // 点(xNew, yNew)为非障碍点
          return xNew * 1000 + yNew;

        --i;
      }

      while (i < d) {
        xNew = x - i;
        yNew = y + (d - i);

        if (xNew >= 0 && yNew < this.m_nRow && !this.IsObstacle(xNew, yNew))
          // 点(xNew, yNew)为非障碍点
          return xNew * 1000 + yNew;

        ++i;
      }

      ++d;
    }

    return 0;
  }

  getSceneHeight() {
    if (tmxInfos[this.curMapId])
      return tmxInfos[this.curMapId].contentSize.height;
    else return 0;
  }
}
