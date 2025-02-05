// Instruction.js
// Created by yuhx Mar/05/2019
//

import crypto from 'node:crypto';
import os from 'node:os';

import type { DummyClient } from './client';
import type { MessageData, SendEvent } from './pack';
import type { TaskData } from './types';
import { CONFIG, CONSTANT, VERSION } from './constant';
import { GEN_NO, HEAD } from './pack';

const TYPE_COUNT_MAX = 6;
const TYPE_ZHUXIAN = 'zhuxian';
const TYPE_ZHIYIN = 'zhiyin';
const TYPE_SHIMEN = 'shimen';
const TYPE_BANGPAI = 'bangpai';
const TYPE_CHUBAO = 'chubao';
const TYPE_XIANGYAO = 'xiangyao';
// const TYPE_XUNLUO = 'xunluo';

const TYPE_YMD = 'yaomodao';
const TYPE_ZYZ = 'zhenyingzhan';
const TYPE_XML = 'xianmolu';
const TYPE_SMKY = 'shanmenkaoyan';
const TYPE_BJBS = 'baijibaishi';
const TYPE_FMJ = 'fumoji';
const TYPE_FS = 'feisheng';
const TYPE_YYS = 'yinyangsha';
const TYPE_KPB = 'kunpengbian';
const TYPE_CWFS = 'chongwufeisheng';
const TYPE_HXJ = 'huanxianjie';

const TYPE_TRANSFORM: Record<string, string> = {
  zhuxian: TYPE_SHIMEN,
  shimen: TYPE_CHUBAO,
  chubao: TYPE_BANGPAI,
  bangpai: TYPE_XIANGYAO,
  xiangyao: TYPE_ZHUXIAN,

  yaomodao: TYPE_YMD,
  zhenyingzhan: TYPE_ZYZ,
  shanmenkaoyan: TYPE_XML,
  baijibaishi: TYPE_BJBS,
  fumoji: TYPE_FMJ,
  feisheng: TYPE_FS,
  yinyangsha: TYPE_YYS,
  kunpengbian: TYPE_KPB,
  chongwufeisheng: TYPE_CWFS,
  huanxianjie: TYPE_HXJ,
};

/**
 * 主线任务
 */
export class InstructionModule {
  lastTime = os.uptime();
  lastTask = '';
  lastState = '';
  xyChatTime = this.lastTime;
  xySwitchTime = this.lastTime;

  typeCount = 0;
  typeLastTime = 0;

  type = '';

  taskPromptTimer: NodeJS.Timeout | null = null;

  constructor(private parent: DummyClient) {
    this.setType(TYPE_ZHUXIAN);

    // 半分钟执行一次
    setInterval(this.onInterval.bind(this), 30000);
  }

  // 发送消息
  sendCmd<K extends keyof SendEvent>(type: K, payload: SendEvent[K][0]) {
    const connection = this.parent.connection;
    if (!connection.getConnectGS()) return;

    connection.send(type, payload);
  }

  // 设置类型
  setType(type: string) {
    if (type === this.type) return;

    if (this.parent.connection && type != TYPE_XIANGYAO) {
      // 离开队伍
      this.sendCmd(HEAD.CMD_QUIT_TEAM, {});

      // 取消匹配
      this.sendCmd(HEAD.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_CANCEL_MATCH_MEMBER,
        para1: '',
        para2: '',
      });
    }

    this.type = type;
    this.typeCount = 0;
    this.typeLastTime = os.uptime();

    if (this.parent.connection) {
      // 开启驱魔香
      this.sendCmd(HEAD.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_OPEN_EXORCISM,
        para1: '',
        para2: '',
      });
    }

    this.setLastTaskInfo(CONSTANT.TASK_NAME.SHIMEN, CONSTANT.TASK_STATE.S0);
    this.autoEquipApply();
  }

  // 定时触发
  onInterval() {
    const { me } = this.parent.modules;
    const connection = this.parent.connection;

    if (!CONFIG.enableAutoTask) {
      // 开关未开启
      return;
    }

    if (!connection?.getConnectGS()) {
      // 没有连上 GS
      return;
    }

    if (me.inCombat) {
      // 战斗中，不检测
      return;
    }

    const taskData = me.taskData[this.lastTask];
    if (
      (!taskData || taskData.task_state == this.lastState) &&
      ++this.typeCount > TYPE_COUNT_MAX
    ) {
      // 切换类型
      this.setType(TYPE_TRANSFORM[this.type]);
    }

    for (const taskType in me.taskData) {
      const val = me.taskData[taskType];

      if (val.refresh) {
        connection.send(HEAD.CMD_REFRESH_TASK_LOG, { name: taskType });
      }
    }

    this.onTaskPrompt(me.taskData);
  }

  // 进行降妖
  onXiangyaoPrompt(_data: unknown) {
    const { me, autoWalk } = this.parent.modules;

    const member = me.teamData[me.data.id];

    //if (this.me.data.level >= 20 && (os.uptime() - this.xyChatTime) >= 120) {
    // var i   = Math.floor(Math.random() * (571+434+4117));
    //var msg = '实得分是放松放松丰盛的分爽肤水的方式冯绍峰分身乏术粉色放水阀飞' + this.me.data.name;

    // if (i < 571) {
    // 发送世界聊天
    // this.me.sendTellEx(2, msg);
    //} else
    //if (i < (571 + 434)) {
    // 发送到帮派频道
    //this.me.sendTellEx(5, msg);
    //} else
    //{
    // 发送到当前频道
    //  this.me.sendTellEx(1, msg);
    // }

    //this.xyChatTime = os.uptime();
    // }

    if (me.data.level < 185) {
      // 还不到降妖的等级，转为做主线
      this.setType(TYPE_ZHUXIAN);
      return false;
    }

    if (os.uptime() - this.typeLastTime > 43200) {
      // 降妖超过 12 小时，转为做主线
      this.setType(TYPE_ZHUXIAN);
      return false;
    }

    let val = me.taskData[CONSTANT.TASK_NAME.LAOJUN_FANU];
    if (val) {
      // 触发了老君发怒，需要跳过
      this.passTaskState(val.task_type, val.task_state);
    }

    if (
      !member &&
      (2 != me.teamMatchData.state || 2 != me.teamMatchData.type)
    ) {
      // 没有组队并且不在匹配中
      if (Math.random() < 0.2) {
        // 以队长身份
        me.teamMatchTeam(2);
      } else {
        me.teamMatchMember(2);
      }

      return true;
    }

    const teamArr = Object.keys(me.teamData);
    if (
      teamArr.length < 3 &&
      (!me.teamMatchData.lastTime ||
        os.uptime() - me.teamMatchData.lastTime > 300)
    ) {
      // x 分钟都还在匹配，对调一下匹配方式
      if (1 != me.teamMatchData.state) me.teamMatchMember(2);
      else me.teamMatchTeam(2);

      return true;
    }

    val = me.taskData[CONSTANT.TASK_NAME.XIANGYAO];
    if (!val || val.task_state != CONSTANT.TASK_STATE.S1) {
      if (member && member.index == 0) {
        if (os.uptime() - this.xySwitchTime >= 600) {
          // 请求线路信息尝试换线
          // 先屏蔽掉 this.me.con.sendCmd('CMD_REQUEST_SERVER_STATUS', { });
          this.xySwitchTime = os.uptime();
        }

        // 需要去接降妖任务
        autoWalk.beginAutoWalk(
          autoWalk.getDest('与#P通灵道人|M=【降妖】降拿妖怪#P对话'),
        );

        if (teamArr.length < 5 && 2 != me.teamMatchData.state) {
          // 开始匹配
          this.sendCmd(HEAD.CMD_START_MATCH_TEAM_LEADER, {
            type: 2,
            minLevel: me.data.level,
            maxLevel: me.data.level + 9,
          });
        }
      }
    } else {
      if (member && member.index == 0) {
        autoWalk.beginAutoWalk(autoWalk.getDest(val.task_prompt));
      }

      this.setLastTaskInfo(val.task_prompt, val.task_state);
    }

    return true;
  }
  // 进行巡逻
  onXunluoPrompt(_data: unknown) {
    if (os.uptime() - this.typeLastTime > 300) {
      // 巡逻超过5分钟，转为做师门
      this.setType(TYPE_SHIMEN);
      return false;
    }

    const { me } = this.parent.modules;
    // const member = me.teamData[me.data.id];
    if (me.data.level < 20) {
      return false;
    }
    if (me.data.level >= 20 && me.data.level < 30) {
      if (me.data.map_id != 8100) {
        //this.me.enterMapEx(8100, 41, 41);
        me.enterMap(CONFIG.tempMap);
        me.enterMap(8100);
      }
      // 关闭驱魔香
      this.sendCmd(HEAD.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_CLOSE_EXORCISM,
        para1: '',
        para2: '',
      });
      //this.me.con.sendCmd("CMD_AUTO_FIGHT_INFO", {});
      // this.me.con.sendCmd("CMD_AUTO_TASK_STATE", { actionType: 7, stage: 1 });
      // this.me.con.sendCmd("CMD_AUTO_TASK_STATE", { actionType: 0, stage: 0 });

      setTimeout(() => {
        if (me.data.map_id != 8100) {
          return;
        }

        me.setEndPos(41, 41);
        me.moveToAround(20);
      }, 2000);
    }

    return true;
  }
  onTaskPrompt(_data: unknown) {
    if (!CONFIG.enableAutoTask) {
      // 开关未开启
      return false;
    }

    if (this.taskPromptTimer) {
      clearTimeout(this.taskPromptTimer);
      this.taskPromptTimer = null;
    }

    this.taskPromptTimer = setTimeout(
      this.onTaskPromptCb.bind(this),
      CONFIG.delayAutoTask,
    );
    return true;
  }

  // 任务数据发生变化
  onTaskPromptCb() {
    const { me, autoWalk } = this.parent.modules;
    const { logger } = this.parent.dummyAppContext;

    let flag = false;
    if (!me.data.id || !me.data.name) {
      logger?.trace('[onTaskPrompt] 缺少 id 或者名字');
      return false;
    }

    const data = me.taskData;
    if (this.type == TYPE_XIANGYAO) {
      // 降妖
      return this.onXiangyaoPrompt(data);
    }

    const member = me.teamData[me.data.id];
    if (member && member.index != 0) {
      // 作为队员在组队中，直接切换成降妖
      this.setType(TYPE_XIANGYAO);
      return false;
    }

    for (const taskType in data) {
      const val = data[taskType];
      if (taskType == '副本奖励') {
        autoWalk.beginAutoWalk(
          autoWalk.getDest('#P赤灵尊神|M=我想领取副本奖励#P领奖'),
        );
        flag = true;
        break;
      }
      if (this.type == TYPE_ZHUXIAN) {
        // 做主线
        switch (taskType) {
          case CONSTANT.TASK_NAME.ZX_FSRM:
            flag = this.changeStateFSRM(val);
            break;

          case CONSTANT.TASK_NAME.ZX_BRSM:
            flag = this.changeStateBRSM(val);
            break;

          case CONSTANT.TASK_NAME.ZX_SYYL:
            flag = this.changeStateSYYL(val);
            break;

          case CONSTANT.TASK_NAME.ZX_TJNC:
            flag = this.changeStateTJNC(val);
            break;

          case CONSTANT.TASK_NAME.ZX_DXWX:
            flag = this.changeStateDXWX(val);
            break;
          case CONSTANT.TASK_NAME.ZX_JRJJ:
            flag = this.changeStateJRJJ(val);
            break;
          case CONSTANT.TASK_NAME.ZX_YDWZ:
            flag = this.changeStateYDWZ(val);
            break;
          case CONSTANT.TASK_NAME.ZX_RMSZ:
            flag = this.changeStateRMSZ(val);
            break;
          case CONSTANT.TASK_NAME.ZX_JHXY:
            flag = this.changeStateJHXY(val);
            break;
          case CONSTANT.TASK_NAME.ZX_HYHS:
            flag = this.changeStateHYHS(val);
            break;
          case CONSTANT.TASK_NAME.ZX_TDZJ:
            flag = this.changeStateTDZJ(val);
            break;
          case CONSTANT.TASK_NAME.ZX_SYZF:
            flag = this.changeStateSYZF(val);
            break;
          case CONSTANT.TASK_NAME.ZX_WLCF:
            flag = this.changeStateWLCF(val);
            break;
          case CONSTANT.TASK_NAME.ZX_TMCX:
            flag = this.changeStateTMCX(val);
            break;

          // case Const.TASK_NAME.ZX_DXWX:
          // 	// 转入做师门
          // 	flag = true;
          // 	this.setType(TYPE_SHIMEN);
          // 	if (this.typeCount < TYPE_COUNT_MAX) {
          // 		this.typeCount = TYPE_COUNT_MAX - 1;
          // 	}
          // 	break;

          default:
            break;
        }

        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_ZHIYIN) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.ZY_LJBP:
            flag = this.changeStateZYLJBP(val);
            break;
          case CONSTANT.TASK_NAME.ZY_WMCB:
            flag = this.changeStateZYWMCB(val);
            break;
          // case Const.TASK_NAME.ZY_XS:
          //   flag = this.changeStateZYXS(val);
          //   break;
          // case Const.TASK_NAME.ZY_CWYS:
          //   flag = this.changeStateZYCWYS(val);
          //   break;
          // case Const.TASK_NAME.ZY_XX:
          //   flag = this.changeStateZYXX(val);
          //   break;
          // case Const.TASK_NAME.ZY_JJC:
          //   flag = this.changeStateZYJJC(val);
          //   break;
          default:
            break;
        }

        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_YMD) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.YMD_YQYG:
            flag = this.changeStateYMDYQYG(val);
            break;
          case CONSTANT.TASK_NAME.YMD_ZJSS:
            flag = this.changeStateYMDZJSS(val);
            break;
          case CONSTANT.TASK_NAME.YMD_SLZD:
            flag = this.changeStateYMDSLZD(val);
            break;
          case CONSTANT.TASK_NAME.YMD_LQEF:
            flag = this.changeStateYMDLQEF(val);
            break;
          case CONSTANT.TASK_NAME.YMD_TXZX:
            flag = this.changeStateYMDTXZX(val);
            break;
          case CONSTANT.TASK_NAME.YMD_YMDD:
            flag = this.changeStateYMDYMDD(val);
            break;
          case CONSTANT.TASK_NAME.YMD_CMWD:
            flag = this.changeStateYMDCMWD(val);
            break;
          default:
            break;
        }

        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_ZYZ) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.ZYZ_MHJS:
            flag = this.changeStateZYZMHJS(val);
            break;
          case CONSTANT.TASK_NAME.ZYZ_RBQD:
            flag = this.changeStateZYZRBQD(val);
            break;
          default:
            break;
        }

        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_XML) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.XML_CXYY:
            flag = this.changeStateXMLCXYY(val);
            break;
          case CONSTANT.TASK_NAME.XML_MJNJ:
            flag = this.changeStateXMLMJNJ(val);
            break;
          case CONSTANT.TASK_NAME.XML_CZZQ:
            flag = this.changeStateXMLCZZQ(val);
            break;
          case CONSTANT.TASK_NAME.XML_ZYFZ:
            flag = this.changeStateXMLZYFZ(val);
            break;
          case CONSTANT.TASK_NAME.XML_ZJNB:
            flag = this.changeStateXMLZJNB(val);
            break;
          case CONSTANT.TASK_NAME.XML_HZXQ:
            flag = this.changeStateXMLHZXQ(val);
            break;
          case CONSTANT.TASK_NAME.XML_FYDJ:
            flag = this.changeStateXMLFYDJ(val);
            break;
          case CONSTANT.TASK_NAME.XML_CZXM:
            flag = this.changeStateXMLCZXM(val);
            break;
          case CONSTANT.TASK_NAME.XML_HJMJ:
            flag = this.changeStateXMLHJMJ(val);
            break;
          case CONSTANT.TASK_NAME.XML_DHDX:
            flag = this.changeStateXMLDHDX(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_SMKY) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.SMKY_Z_MZ:
            flag = this.changeStateSMKYZMZ(val);
            break;
          case CONSTANT.TASK_NAME.SMKY_Z_MD:
            flag = this.changeStateSMKYZMD(val);
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_BJBS) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.BJ_JXBSRW:
          case CONSTANT.TASK_NAME.BJ_MXBSRW:
          case CONSTANT.TASK_NAME.BJ_SXBSRW:
          case CONSTANT.TASK_NAME.BJ_HXBSRW:
          case CONSTANT.TASK_NAME.BJ_TXBSRW:
            flag = this.changeStateBJBSRW(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_FMJ) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.FMJ_TRSQ:
            flag = this.changeStateFMJTRSQ(val);
            break;
          case CONSTANT.TASK_NAME.FMJ_ZQFY:
            flag = this.changeStateFMJZQFY(val);
            break;
          case CONSTANT.TASK_NAME.FMJ_WRQT:
            flag = this.changeStateFMJWRQT(val);
            break;
          case CONSTANT.TASK_NAME.FMJ_FRHW:
            flag = this.changeStateFMJFRHW(val);
            break;
          case CONSTANT.TASK_NAME.FMJ_JJXS:
            flag = this.changeStateFMJJJXS(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_FS) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.FS_YLR:
            flag = this.changeStateFSYLR(val);
            break;
          case CONSTANT.TASK_NAME.FS_BRSM:
            flag = this.changeStateFSBRSM(val);
            break;
          case CONSTANT.TASK_NAME.FS_SYYL:
            flag = this.changeStateDJDEJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DSJ:
            flag = this.changeStateDJDSJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DSIJ:
            flag = this.changeStateDJDSIJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DWJ:
            flag = this.changeStateDJDWJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DLJ:
            flag = this.changeStateDJDLJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DQJ:
            flag = this.changeStateDJDQJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DBJ:
            flag = this.changeStateDJDBJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DJJ:
            flag = this.changeStateDJDJJ(val);
            break;
          case CONSTANT.TASK_NAME.DJ_DSHIJ:
            flag = this.changeStateDJDSHIJ(val);
            break;
          case CONSTANT.TASK_NAME.FS_XDN:
            flag = this.changeStateFSXDN(val);
            break;
          case CONSTANT.TASK_NAME.TP_JZJY:
            flag = this.changeStateTPJZJY(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DYJ:
            flag = this.changeStateTJDYJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DEJ:
            flag = this.changeStateTJDEJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DSJ:
            flag = this.changeStateTJDSJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DSIJ:
            flag = this.changeStateTJDSIJ(val);
            break;
          case CONSTANT.TASK_NAME.NTMSL:
            flag = this.changeStateNTMSL(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DWJ:
            flag = this.changeStateTJDWJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DLJ:
            flag = this.changeStateTJDLJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DQJ:
            flag = this.changeStateTJDQJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DBJ:
            flag = this.changeStateTJDBJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DJJ:
            flag = this.changeStateTJDJJ(val);
            break;
          case CONSTANT.TASK_NAME.TJ_DSHIJ:
            flag = this.changeStateTJDSHIJ(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_YYS) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.YYS_DHYY:
            flag = this.changeStateYYSDHYY(val);
            break;
          case CONSTANT.TASK_NAME.YYS_TYBL:
            flag = this.changeStateYYSTYBL(val);
            break;
          case CONSTANT.TASK_NAME.YYS_JNXZ:
            flag = this.changeStateYYSJNXZ(val);
            break;
          case CONSTANT.TASK_NAME.YYS_PXHS:
            flag = this.changeStateYYSPXHS(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_KPB) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.KPB_BHSQ:
            flag = this.changeStateKPBBHSQ(val);
            break;
          case CONSTANT.TASK_NAME.KPB_WDLZ:
            flag = this.changeStateKPBWDLZ(val);
            break;
          case CONSTANT.TASK_NAME.KPB_HLBX:
            flag = this.changeStateKPBHLBX(val);
            break;
          case CONSTANT.TASK_NAME.KPB_XFHY:
            flag = this.changeStateKPBXFHY(val);
            break;
          case CONSTANT.TASK_NAME.KPB_ZYFM:
            flag = this.changeStateKPBZYFM(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_CWFS) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.CWFS:
            flag = this.changeStateCWFS(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_HXJ) {
        switch (taskType) {
          case CONSTANT.TASK_NAME.HXJ_LQSZ:
            flag = this.changeStateHXJLQSZ(val);
            break;
          case CONSTANT.TASK_NAME.HXJ_JXMJ:
            flag = this.changeStateHXJJXMJ(val);
            break;
          case CONSTANT.TASK_NAME.HXJ_DXYM:
            flag = this.changeStateHXJDXYM(val);
            break;
          case CONSTANT.TASK_NAME.HXJ_FCSM:
            flag = this.changeStateHXJFCSM(val);
            break;
          case CONSTANT.TASK_NAME.HXJ_LWKL:
            flag = this.changeStateHXJLWKL(val);
            break;
          default:
            break;
        }
        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_SHIMEN) {
        // 做师门
        const tempObj = /^sm-(\d+)$/g.exec(taskType);
        if (!tempObj || parseInt(tempObj[1]) > 17)
          // 不是师门任务
          continue;

        flag = false;
        switch (taskType) {
          case CONSTANT.TASK_NAME.SHIMEN004:
            flag = this.changeStateSM004(val);
            break;

          default:
            autoWalk.beginAutoWalk(autoWalk.getDest(val.task_prompt));
            flag = true;
            break;
        }

        if (flag) {
          // 成功了
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      } else if (this.type == TYPE_BANGPAI) {
        // 做帮派任务
        if (
          taskType == CONSTANT.TASK_NAME.BANGPAI_SY ||
          taskType == CONSTANT.TASK_NAME.BANGPAI_SJCL ||
          taskType == CONSTANT.TASK_NAME.BANGPAI_CSMS ||
          taskType == CONSTANT.TASK_NAME.BANGPAI_TJWZ ||
          taskType == CONSTANT.TASK_NAME.BANGPAI_SJYP
        ) {
          autoWalk.beginAutoWalk(autoWalk.getDest(val.task_prompt));
          flag = true;

          if (flag) {
            // 成功了
            this.setLastTaskInfo(taskType, val.task_state);
            return true;
          }
        }
      }
      if (this.type == TYPE_CHUBAO) {
        if (taskType == CONSTANT.TASK_NAME.CHUBAO) {
          // 自动寻路
          autoWalk.beginAutoWalk(autoWalk.getDest(val.task_prompt));
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      }
    }

    if (this.type == TYPE_SHIMEN) {
      // 师门任务
      const val = me.taskData[CONSTANT.TASK_NAME.SHIMEN];
      if (!val || val.task_state == CONSTANT.TASK_STATE.S0) {
        // 需要去接师门任务
        autoWalk.beginAutoWalk(
          autoWalk.getDest('#P' + me.getFamilyBoss() + '|M=【师门】师门任务#P'),
        );
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }

        return true;
      }
    } else if (this.type == TYPE_BANGPAI) {
      if (!me.data['party/name']) {
        // 不在帮派中
        //this.setType(TYPE_CHUBAO);
      } else {
        autoWalk.beginAutoWalk(
          autoWalk.getDest('#P帮派总管|M=【帮派任务】我要为帮派出力#P'),
        );
      }

      if (this.typeCount < TYPE_COUNT_MAX) {
        this.typeCount = TYPE_COUNT_MAX - 1;
      }

      return true;
    } else if (this.type == TYPE_CHUBAO) {
      // 需要去接除暴任务
      autoWalk.beginAutoWalk(autoWalk.getDest('#P李总兵|M=【除暴】除暴安良#P'));
      if (this.typeCount < TYPE_COUNT_MAX) {
        this.typeCount = TYPE_COUNT_MAX - 1;
      }

      return true;
    }

    if (!flag) {
      if (this.typeCount < TYPE_COUNT_MAX) {
        this.typeCount = TYPE_COUNT_MAX - 1;
      }
    }

    return false;
  }

  // NPC 商店列表
  onGoodsList(info: MessageData<HEAD.MSG_GOODS_LIST>) {
    let goodName;
    const taskArr = [
      CONSTANT.TASK_NAME.SHIMEN001,
      CONSTANT.TASK_NAME.BANGPAI_SJYP,
    ];

    const { me } = this.parent.modules;
    const con = this.parent.connection;

    for (const taskType of taskArr) {
      const data = me.taskData[taskType];
      if (!data) continue;

      let arr = data.task_prompt.split('#P');
      if (arr.length != 3) continue;

      arr = arr[1].split('=');
      if (arr.length != 3) continue;

      goodName = arr[2];
      if (!info.goods[goodName] || me.talkNpcId === null) continue;

      // 购买商品
      con.send(HEAD.CMD_GOODS_BUY, {
        shipper: me.talkNpcId,
        pos: info.goods[goodName].goods_no,
        amount: 1,
        to_pos: 0,
      });
    }
  }

  // NPC 野生宠物商店列表
  onOpenExchangeShop(info: MessageData<HEAD.MSG_OPEN_EXCHANGE_SHOP>) {
    let goodName;
    const { me } = this.parent.modules;
    const con = this.parent.connection;
    const taskArr = [
      CONSTANT.TASK_NAME.SHIMEN007,
      CONSTANT.TASK_NAME.BANGPAI_TJWZ,
    ];

    for (const taskType of taskArr) {
      const data = me.taskData[taskType];
      if (!data) continue;

      let arr = data.task_prompt.split('#P');
      if (arr.length != 3) continue;

      arr = arr[1].split(':');
      if (arr.length != 4) continue;

      goodName = arr[3];
      if (!info.items[goodName]) continue;

      // 购买商品
      con.send(HEAD.CMD_EXCHANGE_GOODS, {
        type: 1,
        name: goodName,
        amount: 1,
      });
    }
  }

  // 打开菜单
  onMenuList(id: number, menuList: Record<string, string>) {
    const arr = Object.keys(menuList);
    let data;
    let npcData;

    if (!CONFIG.enableAutoTask) {
      // 开关未开启
      return false;
    }

    if (arr.length == 0) return false;

    const { me } = this.parent.modules;

    do {
      // 师门任务 13
      data = me.taskData[CONSTANT.TASK_NAME.SHIMEN013];
      if (!data || data.task_state != CONSTANT.TASK_STATE.S2) break;

      npcData = me.appearData[id];
      if (!npcData || npcData.name != '段铁心' || arr.length != 3) break;

      // 选择与上一次不同的选项
      let i = arr.indexOf(data.lastAnswer ?? '');
      if (i >= 0) {
        arr.splice(i, 1);
      }

      i = Math.floor(Math.random() * arr.length);
      data.lastAnswer = arr[i];
      me.selectMenuItem({ id: id, menu_item: menuList[arr[i]], para: '' });
      return true;
      // eslint-disable-next-line no-constant-condition
    } while (false);

    // 默认选第一个选项
    me.selectMenuItem({ id: id, menu_item: menuList[arr[0]], para: '' });
    return true;
  }

  // 升级了
  onLevelUp(_oldLevel: number, newLevel: number) {
    const { me } = this.parent.modules;
    const con = this.parent.connection;

    switch (newLevel) {
      case 10:
      case 15:
      case 20:
        // 做主线
        this.setType(TYPE_ZHUXIAN);

        // 请求线路信息尝试换线
        // 先屏蔽掉 this.me.con.sendCmd('CMD_REQUEST_SERVER_STATUS', { });
        //活跃签到
        con.send(HEAD.CMD_SEVENDAY_GIFT_FETCH, {
          type: 1,
        });
        break;

      case 25:
      case 26:
        if (!me.data['party/name']) {
          // 查询帮派列表，尝试加入帮派
          con.send(HEAD.CMD_QUERY_PARTYS, {
            type: 'order',
            para: '-1',
          });
        }
        break;

      case 27:
        if (!me.data['party/name']) {
          // 没有帮派，创建一个
          con.send(HEAD.CMD_CREATE_PARTY, {
            name: me.data.name,
            announce: me.data.name,
          });
        }
        break;
      case 68:
        //购买时装
        con.send(HEAD.CMD_OPEN_ONLINE_MALL, {
          name: '',
          para: '',
        });
        // eslint-disable-next-line no-case-declarations
        const options = [
          'R0005020',
          'R0005021',
          'R0005022',
          'R0005023',
          'R0005024',
          'R0005025',
          'R0005026',
          'R0005027',
          'R0005028',
          'R0005029',
          'R0005030',
          'R0005031',
          'R0005032',
          'R0005033',
          'R0005034',
          'R0005035',
          'R0005036',
          'R0005037',
          'R0005038',
          'R0005039',
          'R0005040',
          'R0005041',
          'R0005042',
          'R0005043',
          'R0005044',
          'R0005045',
          'R0005046',
          'R0005047',
          'R0005048',
          'R0005049',
        ];
        // eslint-disable-next-line no-case-declarations
        const rand_options =
          options[Math.floor(Math.random() * options.length)];
        con.send(HEAD.CMD_BUY_FROM_ONLINE_MALL, {
          id: rand_options,
          num: 1,
        });
        break;
      case 70:
        //穿戴时装
        for (const pos in me.items) {
          const val = me.items[pos];
          if (!val || val.pos < 41) continue;
          if (
            '千秋梦' == val.name ||
            '汉宫秋' == val.name ||
            '龙吟水' == val.name ||
            '凤鸣空' == val.name ||
            '峥岚衣' == val.name ||
            '水光衫' == val.name ||
            '如意年' == val.name ||
            '吉祥天' == val.name ||
            '狐灵逸' == val.name ||
            '狐灵娇' == val.name ||
            '望月白' == val.name ||
            '霜夜雪' == val.name ||
            '极道棋魂' == val.name ||
            '仙道棋心' == val.name ||
            '山藏海' == val.name ||
            '水牧云' == val.name ||
            '射天狼' == val.name ||
            '策马行' == val.name ||
            '逍遥游' == val.name ||
            '彩云归' == val.name ||
            '晓风寒' == val.name ||
            '兰亭晚' == val.name ||
            '山河万象' == val.name ||
            '凤鸣九霄' == val.name ||
            '神音仙乐' == val.name ||
            '妙舞天律' == val.name ||
            '一见钟情' == val.name ||
            '一见倾心' == val.name ||
            '齐天盖世' == val.name ||
            '齐天风华' == val.name ||
            '凤鸣空' == val.name ||
            '峥岚衣' == val.name
          ) {
            con.send(HEAD.CMD_APPLY, { pos: val.pos, amount: 1 });
            con.send(HEAD.CMD_CONFIRM_RESULT, { result: '1' });
            continue;
          }
        }
        break;
      case 75:
        // 做帮派
        this.setType(TYPE_BANGPAI);
        break;
      case 76:
        //使用飞行器
        for (const pos in me.items) {
          const val = me.items[pos];
          if (!val || val.pos < 41) continue;
          // if(this.me.data.level>=75){
          if (CONFIG.equip_fly == val.name) {
            con.send(HEAD.CMD_EQUIP, { pos: val.pos, equip_part: 40 });
            continue;
          }
        }
        // }
        break;

      case 185:
        // 去降妖
        this.autoEquipApply();
        this.setType(TYPE_XIANGYAO);
        break;

      default:
        break;
    }
  }

  // 设置最后关系的任务
  setLastTaskInfo(taskName: string, taskState: string) {
    if (this.lastTask == taskName && this.lastState == taskState)
      // 没有变化
      return;

    this.typeCount = 0;
    this.lastTask = taskName;
    this.lastState = taskState;
    this.lastTime = os.uptime();
  }

  // 跳过当前任务状态
  passTaskState(taskName: string, taskState: string) {
    if (null == taskState) taskState = '';

    const { me } = this.parent.modules;
    const con = this.parent.connection;

    const md5 = crypto.createHash('md5');
    const str =
      'console_auth_key:#' + VERSION.ver_code + me.data.id + taskState;
    const sign = md5.update(str).digest('hex').toUpperCase();

    // 跳过任务状态
    con.send(HEAD.CMD_CONSOLE_PASS_TASK_STATE, {
      name: taskName,
      state: taskState,
      auth_key: sign,
      ver: VERSION.ver_code,
    });
  }

  // 自动穿装备使用道具
  autoEquipApply() {
    const { me } = this.parent.modules;

    let equipWrist;

    for (const pos in me.items) {
      const val = me.items[pos];
      if (!val || val.pos < 41) continue;

      if ('血池' === val.name || '灵池' === val.name || '驯兽诀' === val.name) {
        // 使用道具
        this.sendCmd(HEAD.CMD_APPLY, { pos: val.pos, amount: 1 });
        continue;
      }

      if (null === val.equip_type || val.equip_type === undefined) {
        // 不需要装备
        continue;
      }

      if (6 === val.equip_type) {
        // 首饰
        if (equipWrist) {
          this.sendCmd(HEAD.CMD_EQUIP, { pos: val.pos, equip_part: 7 });
        } else {
          this.sendCmd(HEAD.CMD_EQUIP, { pos: val.pos, equip_part: 6 });
          this.sendCmd(HEAD.CMD_EQUIP, { pos: val.pos, equip_part: 7 });
          equipWrist = true;
        }
      } else {
        // 装备
        this.sendCmd(HEAD.CMD_EQUIP, {
          pos: val.pos,
          equip_part: val.equip_type,
        });
      }
    }
  }

  // 主线—浮生若梦
  changeStateFSRM(data: { task_prompt: string; task_state: string }) {
    if (!data.task_prompt || !data.task_state || '' === data.task_state)
      return false;

    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S2:
        this.autoEquipApply();
        return true;

      case CONSTANT.TASK_STATE.S4:
        this.autoEquipApply();
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  // 主线—拜入师门
  changeStateBRSM(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 发送消息给服务器
    this.passTaskState(data.task_type, data.task_state);

    const con = this.parent.connection;
    const { autoWalk, me } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '0',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 升级技能
        this.autoEquipApply();
        con.send(HEAD.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.send(HEAD.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        return true;

      case CONSTANT.TASK_STATE.S14:
        // 召唤守护
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '云霄童子',
          para2: '',
        });
        return true;

      case CONSTANT.TASK_STATE.S17:
        // 召唤守护
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '碧玉童子',
          para2: '',
        });
        con.send(HEAD.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.send(HEAD.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S23:
        // 再一次升级技能
        con.send(HEAD.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.send(HEAD.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S26:
        // 召唤守护
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '水灵童子',
          para2: '',
        });
        con.send(HEAD.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.send(HEAD.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S31:
        // 强制转换类型
        this.setType(TYPE_SHIMEN);
        break;

      case CONSTANT.TASK_STATE.S32:
        // 召唤守护
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '赤霞童子',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  // 主线—山雨欲来
  // 主线—山雨欲来
  changeStateSYYL(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    const con = this.parent.connection;
    const { autoWalk, me } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '1',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S23:
        // 发起喊话
        me.sendTellEx(1, '猴子也要称霸王');
        // 直接跳过
        this.passTaskState(data.task_type, data.task_state);
        break;

      case CONSTANT.TASK_STATE.S33:
        // 尝试跳过
        this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  // 主线—天机难测
  changeStateTJNC(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '2',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—道心我心
  changeStateDXWX(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '3',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S15:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;
      case CONSTANT.TASK_STATE.S28:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;
      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—渐入佳境
  changeStateJRJJ(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '4',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;
      case CONSTANT.TASK_STATE.S15:
        // TODO: 调用辅助API
        // this.callRobotAuxiliaryApi(me.account);
        return true;
      case CONSTANT.TASK_STATE.S33:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;
      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—欲渡无舟
  changeStateYDWZ(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '5',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;
      case CONSTANT.TASK_STATE.S34:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;
      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—如梦似真
  changeStateRMSZ(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }
    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '6',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;
      case CONSTANT.TASK_STATE.S35:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;
      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—镜花水月
  changeStateJHXY(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }
    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '7',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—画外河山
  changeStateHYHS(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '8',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;
      case CONSTANT.TASK_STATE.S33:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—天地之间
  changeStateTDZJ(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '9',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—谁与争锋
  changeStateSYZF(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '10',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 自动装备
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—万里乘风
  changeStateWLCF(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '11',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  //主线—天魔初现
  changeStateTMCX(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    const con = this.parent.connection;
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.send(HEAD.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '12',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }

  changeStateCommon = (data: TaskData) => {
    const { autoWalk } = this.parent.modules;
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateFSBRSM = this.changeStateCommon;
  changeStateZYWMCB = this.changeStateCommon;
  changeStateZYXS = this.changeStateCommon;
  changeStateZYCWYS = this.changeStateCommon;
  changeStateZYXX = this.changeStateCommon;
  changeStateZYJJC = this.changeStateCommon;
  changeStateZYLJBP = this.changeStateCommon;
  changeStateYMDYQYG = this.changeStateCommon;
  changeStateYMDZJSS = this.changeStateCommon;
  changeStateYMDSLZD = this.changeStateCommon;
  changeStateYMDLQEF = this.changeStateCommon;
  changeStateYMDTXZX = this.changeStateCommon;
  changeStateXMLCXYY = this.changeStateCommon;
  changeStateXMLMJNJ = this.changeStateCommon;
  changeStateYMDYMDD = this.changeStateCommon;
  changeStateZYZMHJS = this.changeStateCommon;
  changeStateXMLCZZQ = this.changeStateCommon;
  changeStateXMLZYFZ = this.changeStateCommon;

  changeStateZYZRBQD(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;
    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }
    const { autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S2:
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;
      default:
        break;
    }
    // 自动寻路
    autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
    return true;
  }
  changeStateXMLZJNB = this.changeStateCommon;
  changeStateYMDCMWD = this.changeStateCommon;
  changeStateXMLHZXQ = this.changeStateCommon;
  changeStateXMLFYDJ = this.changeStateCommon;
  changeStateXMLCZXM = this.changeStateCommon;
  changeStateXMLHJMJ = this.changeStateCommon;
  changeStateXMLDHDX = this.changeStateCommon;
  changeStateSMKYZMZ = this.changeStateCommon;
  changeStateSMKYZMD = this.changeStateCommon;
  changeStateBJBSRW = this.changeStateCommon;
  changeStateFMJTRSQ = this.changeStateCommon;
  changeStateFMJZQFY = this.changeStateCommon;
  changeStateFMJWRQT = this.changeStateCommon;
  changeStateFMJFRHW = this.changeStateCommon;
  changeStateFMJJJXS = this.changeStateCommon;
  changeStateFSYLR = this.changeStateCommon;
  changeStateDJDYJ = this.changeStateCommon;
  changeStateDJDEJ = this.changeStateCommon;
  changeStateDJDSJ = this.changeStateCommon;
  changeStateDJDSIJ = this.changeStateCommon;
  changeStateDJDWJ = this.changeStateCommon;
  changeStateDJDLJ = this.changeStateCommon;
  changeStateDJDQJ = this.changeStateCommon;
  changeStateDJDBJ = this.changeStateCommon;
  changeStateDJDJJ = this.changeStateCommon;
  changeStateDJDSHIJ = this.changeStateCommon;
  changeStateYYSDHYY = this.changeStateCommon;
  changeStateYYSTYBL = this.changeStateCommon;
  changeStateYYSJNXZ = this.changeStateCommon;
  changeStateYYSPXHS = this.changeStateCommon;
  changeStateKPBBHSQ = this.changeStateCommon;
  changeStateKPBWDLZ = this.changeStateCommon;
  changeStateKPBHLBX = this.changeStateCommon;
  changeStateKPBXFHY = this.changeStateCommon;
  changeStateKPBZYFM = this.changeStateCommon;
  changeStateCWFS = this.changeStateCommon;
  changeStateHXJLQSZ = this.changeStateCommon;
  changeStateHXJJXMJ = this.changeStateCommon;
  changeStateHXJDXYM = this.changeStateCommon;
  changeStateHXJFCSM = this.changeStateCommon;
  changeStateHXJLWKL = this.changeStateCommon;
  changeStateFSXDN = this.changeStateCommon;
  changeStateTPJZJY = this.changeStateCommon;
  changeStateTJDYJ = this.changeStateCommon;
  changeStateTJDEJ = this.changeStateCommon;
  changeStateTJDSJ = this.changeStateCommon;
  changeStateTJDSIJ = this.changeStateTJDSJ;
  changeStateNTMSL = this.changeStateTJDSJ;
  changeStateTJDWJ = this.changeStateTJDSJ;
  changeStateTJDLJ = this.changeStateTJDSJ;
  changeStateTJDQJ = this.changeStateTJDSJ;
  changeStateTJDBJ = this.changeStateTJDSJ;
  changeStateTJDJJ = this.changeStateTJDSJ;
  changeStateTJDSHIJ = this.changeStateTJDSJ;

  // 师门004
  changeStateSM004(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    const { autoWalk, me } = this.parent.modules;
    const connection = this.parent.connection;

    let itemName = '';

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S2:
        // 使用道具
        // let itemName = '';

        do {
          let arr = data.task_prompt.split('#@');
          if (arr.length != 3) break;

          arr = arr[1].split('=');
          if (arr.length != 2) break;

          itemName = arr[1];
          // eslint-disable-next-line no-constant-condition
        } while (false);

        if (!itemName) break;

        for (const pos in me.items) {
          const val = me.items[pos];
          if (!val || val.name != itemName) continue;

          // 使用道具
          connection.send(HEAD.CMD_APPLY, { pos: val.pos, amount: 1 });
          return true;
        }
        break;

      default:
        // 自动寻路
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;
    }

    return false;
  }
}
