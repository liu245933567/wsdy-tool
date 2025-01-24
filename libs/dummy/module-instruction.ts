// Instruction.js
// Created by yuhx Mar/05/2019
//

import os from 'os';

import type { DummyClient } from './client';
import type { SendEvent } from './pack';
import { CONFIG, CONSTANT } from './constant';
import { GEN_NO, HEAD } from './pack';

const TYPE_COUNT_MAX = 6;
const TYPE_ZHUXIAN = 'zhuxian';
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

const TYPE_TRANSFORM = {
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
  onInterval = function () {
    let taskData;

    if (!CONFIG.enableAutoTask) {
      // 开关未开启
      return;
    }

    if (!this.me.con?.getConnectGS()) {
      // 没有连上 GS
      return;
    }

    if (this.me.inCombat) {
      // 战斗中，不检测
      return;
    }

    taskData = this.me.taskData[this.lastTask];
    if (
      (!taskData || taskData.task_state == this.lastState) &&
      ++this.typeCount > TYPE_COUNT_MAX
    ) {
      // 切换类型
      this.setType(TYPE_TRANSFORM[this.type]);
    }

    for (const taskType in this.me.taskData) {
      const val = this.me.taskData[taskType];

      if (val.refresh) {
        this.me.con.sendCmd('CMD_REFRESH_TASK_LOG', { name: taskType });
      }
    }

    this.onTaskPrompt(this.me.taskData);
  };

  // 进行降妖
  onXiangyaoPrompt = function (data) {
    const member = this.me.teamData[this.me.data.id];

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

    if (this.me.data.level < 185) {
      // 还不到降妖的等级，转为做主线
      this.setType(TYPE_ZHUXIAN);
      return false;
    }

    if (os.uptime() - this.typeLastTime > 43200) {
      // 降妖超过 12 小时，转为做主线
      this.setType(TYPE_ZHUXIAN);
      return false;
    }

    var val = this.me.taskData[Const.TASK_NAME.LAOJUN_FANU];
    if (val) {
      // 触发了老君发怒，需要跳过
      this.passTaskState(val.task_type, val.task_state);
    }

    if (
      !member &&
      (2 != this.me.teamMatchData.state || 2 != this.me.teamMatchData.type)
    ) {
      // 没有组队并且不在匹配中
      if (Math.random() < 0.2) {
        // 以队长身份
        this.me.teamMatchTeam(2);
      } else {
        this.me.teamMatchMember(2);
      }

      return true;
    }

    const teamArr = Object.keys(this.me.teamData);
    if (
      teamArr.length < 3 &&
      (!this.me.teamMatchData.lastTime ||
        os.uptime() - this.me.teamMatchData.lastTime > 300)
    ) {
      // x 分钟都还在匹配，对调一下匹配方式
      if (1 != this.me.teamMatchData.state) this.me.teamMatchMember(2);
      else this.me.teamMatchTeam(2);

      return true;
    }

    var val = this.me.taskData[Const.TASK_NAME.XIANGYAO];
    if (!val || val.task_state != Const.TASK_STATE.S1) {
      if (member && member.index == 0) {
        if (os.uptime() - this.xySwitchTime >= 600) {
          // 请求线路信息尝试换线
          // 先屏蔽掉 this.me.con.sendCmd('CMD_REQUEST_SERVER_STATUS', { });
          this.xySwitchTime = os.uptime();
        }

        // 需要去接降妖任务
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest('与#P通灵道人|M=【降妖】降拿妖怪#P对话'),
        );

        if (teamArr.length < 5 && 2 != this.me.teamMatchData.state) {
          // 开始匹配
          this.me.sendCmd('CMD_START_MATCH_TEAM_LEADER', {
            type: 2,
            minLevel: this.me.data.level,
            maxLevel: this.me.data.level + 9,
          });
        }
      }
    } else {
      if (member && member.index == 0) {
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(val.task_prompt),
        );
      }

      this.setLastTaskInfo(val.task_prompt, val.task_state);
    }

    return true;
  };
  // 进行巡逻
  onXunluoPrompt = function (data) {
    if (os.uptime() - this.typeLastTime > 300) {
      // 巡逻超过5分钟，转为做师门
      this.setType(TYPE_SHIMEN);
      return false;
    }

    const member = this.me.teamData[this.me.data.id];
    if (this.me.data.level < 20) {
      return false;
    }
    if (this.me.data.level >= 20 && this.me.data.level < 30) {
      if (this.me.data.map_id != 8100) {
        //this.me.enterMapEx(8100, 41, 41);
        this.me.enterMap(cfg.tempMap);
        this.me.enterMap(8100);
      }
      // 关闭驱魔香
      this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
        type: GenNo.NOTIFY_CLOSE_EXORCISM,
        para1: '',
        para2: '',
      });
      //this.me.con.sendCmd("CMD_AUTO_FIGHT_INFO", {});
      // this.me.con.sendCmd("CMD_AUTO_TASK_STATE", { actionType: 7, stage: 1 });
      // this.me.con.sendCmd("CMD_AUTO_TASK_STATE", { actionType: 0, stage: 0 });
      const instruction = this;
      setTimeout(function () {
        if (instruction.me.data.map_id != 8100) {
          return;
        }

        instruction.me.setEndPos(41, 41);
        instruction.me.moveToAround(20);
      }, 2000);
    }

    return true;
  };
  onTaskPrompt = function (data) {
    if (!cfg.enableAutoTask) {
      // 开关未开启
      return false;
    }

    clearTimeout(this.taskPromptTimer);
    this.taskPromptTimer = setTimeout(
      this.onTaskPromptCb.bind(this),
      cfg.delayAutoTask,
    );
    return true;
  };

  // 任务数据发生变化
  onTaskPromptCb = function () {
    let flag = false;
    if (!this.me.data.id || !this.me.data.name) {
      this.me.trace('[onTaskPrompt] 缺少 id 或者名字');
      return false;
    }

    const data = this.me.taskData;
    if (this.type == TYPE_XIANGYAO) {
      // 降妖
      return this.onXiangyaoPrompt(data);
    }

    const member = this.me.teamData[this.me.data.id];
    if (member && member.index != 0) {
      // 作为队员在组队中，直接切换成降妖
      this.setType(TYPE_XIANGYAO);
      return false;
    }

    for (const taskType in data) {
      var val = data[taskType];
      if (taskType == '副本奖励') {
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest('#P赤灵尊神|M=我想领取副本奖励#P领奖'),
        );
        flag = true;
        break;
      }
      if (this.type == TYPE_ZHUXIAN) {
        // 做主线
        switch (taskType) {
          case Const.TASK_NAME.ZX_FSRM:
            flag = this.changeStateFSRM(val);
            break;

          case Const.TASK_NAME.ZX_BRSM:
            flag = this.changeStateBRSM(val);
            break;

          case Const.TASK_NAME.ZX_SYYL:
            flag = this.changeStateSYYL(val);
            break;

          case Const.TASK_NAME.ZX_TJNC:
            flag = this.changeStateTJNC(val);
            break;

          case Const.TASK_NAME.ZX_DXWX:
            flag = this.changeStateDXWX(val);
            break;
          case Const.TASK_NAME.ZX_JRJJ:
            flag = this.changeStateJRJJ(val);
            break;
          case Const.TASK_NAME.ZX_YDWZ:
            flag = this.changeStateYDWZ(val);
            break;
          case Const.TASK_NAME.ZX_RMSZ:
            flag = this.changeStateRMSZ(val);
            break;
          case Const.TASK_NAME.ZX_JHXY:
            flag = this.changeStateJHXY(val);
            break;
          case Const.TASK_NAME.ZX_HYHS:
            flag = this.changeStateHYHS(val);
            break;
          case Const.TASK_NAME.ZX_TDZJ:
            flag = this.changeStateTDZJ(val);
            break;
          case Const.TASK_NAME.ZX_SYZF:
            flag = this.changeStateSYZF(val);
            break;
          case Const.TASK_NAME.ZX_WLCF:
            flag = this.changeStateWLCF(val);
            break;
          case Const.TASK_NAME.ZX_TMCX:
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
          case Const.TASK_NAME.ZY_LJBP:
            flag = this.changeStateZYLJBP(val);
            break;
          case Const.TASK_NAME.ZY_WMCB:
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
          case Const.TASK_NAME.YMD_YQYG:
            flag = this.changeStateYMDYQYG(val);
            break;
          case Const.TASK_NAME.YMD_ZJSS:
            flag = this.changeStateYMDZJSS(val);
            break;
          case Const.TASK_NAME.YMD_SLZD:
            flag = this.changeStateYMDSLZD(val);
            break;
          case Const.TASK_NAME.YMD_LQEF:
            flag = this.changeStateYMDLQEF(val);
            break;
          case Const.TASK_NAME.YMD_TXZX:
            flag = this.changeStateYMDTXZX(val);
            break;
          case Const.TASK_NAME.YMD_YMDD:
            flag = this.changeStateYMDYMDD(val);
            break;
          case Const.TASK_NAME.YMD_CMWD:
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
          case Const.TASK_NAME.ZYZ_MHJS:
            flag = this.changeStateZYZMHJS(val);
            break;
          case Const.TASK_NAME.ZYZ_RBQD:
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
          case Const.TASK_NAME.XML_CXYY:
            flag = this.changeStateXMLCXYY(val);
            break;
          case Const.TASK_NAME.XML_MJNJ:
            flag = this.changeStateXMLMJNJ(val);
            break;
          case Const.TASK_NAME.XML_CZZQ:
            flag = this.changeStateXMLCZZQ(val);
            break;
          case Const.TASK_NAME.XML_ZYFZ:
            flag = this.changeStateXMLZYFZ(val);
            break;
          case Const.TASK_NAME.XML_ZJNB:
            flag = this.changeStateXMLZJNB(val);
            break;
          case Const.TASK_NAME.XML_HZXQ:
            flag = this.changeStateXMLHZXQ(val);
            break;
          case Const.TASK_NAME.XML_FYDJ:
            flag = this.changeStateXMLFYDJ(val);
            break;
          case Const.TASK_NAME.XML_CZXM:
            flag = this.changeStateXMLCZXM(val);
            break;
          case Const.TASK_NAME.XML_HJMJ:
            flag = this.changeStateXMLHJMJ(val);
            break;
          case Const.TASK_NAME.XML_DHDX:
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
          case Const.TASK_NAME.SMKY_Z_MZ:
            flag = this.changeStateSMKYZMZ(val);
            break;
          case Const.TASK_NAME.SMKY_Z_MD:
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
          case Const.TASK_NAME.BJ_JXBSRW:
          case Const.TASK_NAME.BJ_MXBSRW:
          case Const.TASK_NAME.BJ_SXBSRW:
          case Const.TASK_NAME.BJ_HXBSRW:
          case Const.TASK_NAME.BJ_TXBSRW:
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
          case Const.TASK_NAME.FMJ_TRSQ:
            flag = this.changeStateFMJTRSQ(val);
            break;
          case Const.TASK_NAME.FMJ_ZQFY:
            flag = this.changeStateFMJZQFY(val);
            break;
          case Const.TASK_NAME.FMJ_WRQT:
            flag = this.changeStateFMJWRQT(val);
            break;
          case Const.TASK_NAME.FMJ_FRHW:
            flag = this.changeStateFMJFRHW(val);
            break;
          case Const.TASK_NAME.FMJ_JJXS:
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
          case Const.TASK_NAME.FS_YLR:
            flag = this.changeStateFSYLR(val);
            break;
          // case Const.TASK_NAME.DJ_DYJ:
          // 	flag = this.changeStateDJDYJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DEJ:
          // 	flag = this.changeStateDJDEJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DSJ:
          // 	flag = this.changeStateDJDSJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DSIJ:
          // 	flag = this.changeStateDJDSIJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DWJ:
          // 	flag = this.changeStateDJDWJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DLJ:
          // 	flag = this.changeStateDJDLJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DQJ:
          // 	flag = this.changeStateDJDQJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DBJ:
          // 	flag = this.changeStateDJDBJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DJJ:
          // 	flag = this.changeStateDJDJJ(val);
          // 	break;
          // case Const.TASK_NAME.DJ_DSHIJ:
          // 	flag = this.changeStateDJDSHIJ(val);
          // 	break;
          // case Const.TASK_NAME.FS_XDN:
          // 	flag = this.changeStateFSXDN(val);
          // 	break;
          // case Const.TASK_NAME.TP_JZJY:
          // 	flag = this.changeStateTPJZJY(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DYJ:
          // 	flag = this.changeStateTJDYJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DEJ:
          // 	flag = this.changeStateTJDEJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DSJ:
          // 	flag = this.changeStateTJDSJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DSIJ:
          // 	flag = this.changeStateTJDSIJ(val);
          // 	break;
          // case Const.TASK_NAME.NTMSL:
          // 	flag = this.changeStateNTMSL(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DWJ:
          // 	flag = this.changeStateTJDWJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DLJ:
          // 	flag = this.changeStateTJDLJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DQJ:
          // 	flag = this.changeStateTJDQJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DBJ:
          // 	flag = this.changeStateTJDBJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DJJ:
          // 	flag = this.changeStateTJDJJ(val);
          // 	break;
          // case Const.TASK_NAME.TJ_DSHIJ:
          // 	flag = this.changeStateTJDSHIJ(val);
          // 	break;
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
          case Const.TASK_NAME.YYS_DHYY:
            flag = this.changeStateYYSDHYY(val);
            break;
          case Const.TASK_NAME.YYS_TYBL:
            flag = this.changeStateYYSTYBL(val);
            break;
          case Const.TASK_NAME.YYS_JNXZ:
            flag = this.changeStateYYSJNXZ(val);
            break;
          case Const.TASK_NAME.YYS_PXHS:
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
          case Const.TASK_NAME.KPB_BHSQ:
            flag = this.changeStateKPBBHSQ(val);
            break;
          case Const.TASK_NAME.KPB_WDLZ:
            flag = this.changeStateKPBWDLZ(val);
            break;
          case Const.TASK_NAME.KPB_HLBX:
            flag = this.changeStateKPBHLBX(val);
            break;
          case Const.TASK_NAME.KPB_XFHY:
            flag = this.changeStateKPBXFHY(val);
            break;
          case Const.TASK_NAME.KPB_ZYFM:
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
          case Const.TASK_NAME.CWFS:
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
          case Const.TASK_NAME.HXJ_LQSZ:
            flag = this.changeStateHXJLQSZ(val);
            break;
          case Const.TASK_NAME.HXJ_JXMJ:
            flag = this.changeStateHXJJXMJ(val);
            break;
          case Const.TASK_NAME.HXJ_DXYM:
            flag = this.changeStateHXJDXYM(val);
            break;
          case Const.TASK_NAME.HXJ_FCSM:
            flag = this.changeStateHXJFCSM(val);
            break;
          case Const.TASK_NAME.HXJ_LWKL:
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
        const tempObj = /^sm\-(\d+)$/g.exec(taskType);
        if (!tempObj || parseInt(tempObj[1]) > 17)
          // 不是师门任务
          continue;

        flag = false;
        switch (taskType) {
          case Const.TASK_NAME.SHIMEN004:
            flag = this.changeStateSM004(val);
            break;

          default:
            this.me.autoWalk.beginAutoWalk(
              this.me.autoWalk.getDest(val.task_prompt),
            );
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
          taskType == Const.TASK_NAME.BANGPAI_SY ||
          taskType == Const.TASK_NAME.BANGPAI_SJCL ||
          taskType == Const.TASK_NAME.BANGPAI_CSMS ||
          taskType == Const.TASK_NAME.BANGPAI_TJWZ ||
          taskType == Const.TASK_NAME.BANGPAI_SJYP
        ) {
          this.me.autoWalk.beginAutoWalk(
            this.me.autoWalk.getDest(val.task_prompt),
          );
          flag = true;

          if (flag) {
            // 成功了
            this.setLastTaskInfo(taskType, val.task_state);
            return true;
          }
        }
      }
      if (this.type == TYPE_CHUBAO) {
        if (taskType == Const.TASK_NAME.CHUBAO) {
          // 自动寻路
          this.me.autoWalk.beginAutoWalk(
            this.me.autoWalk.getDest(val.task_prompt),
          );
          this.setLastTaskInfo(taskType, val.task_state);
          return true;
        }
      }
    }

    if (this.type == TYPE_SHIMEN) {
      // 师门任务
      var val = this.me.taskData[Const.TASK_NAME.SHIMEN];
      if (!val || val.task_state == Const.TASK_STATE.S0) {
        // 需要去接师门任务
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(
            '#P' + this.me.getFamilyBoss() + '|M=【师门】师门任务#P',
          ),
        );
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }

        return true;
      }
    } else if (this.type == TYPE_BANGPAI) {
      if (!this.me.data['party/name']) {
        // 不在帮派中
        //this.setType(TYPE_CHUBAO);
      } else {
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest('#P帮派总管|M=【帮派任务】我要为帮派出力#P'),
        );
      }

      if (this.typeCount < TYPE_COUNT_MAX) {
        this.typeCount = TYPE_COUNT_MAX - 1;
      }

      return true;
    } else if (this.type == TYPE_CHUBAO) {
      // 需要去接除暴任务
      this.me.autoWalk.beginAutoWalk(
        this.me.autoWalk.getDest('#P李总兵|M=【除暴】除暴安良#P'),
      );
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
  };

  // NPC 商店列表
  onGoodsList = function (info) {
    let goodName;
    const taskArr = [Const.TASK_NAME.SHIMEN001, Const.TASK_NAME.BANGPAI_SJYP];

    for (const i in taskArr) {
      const data = this.me.taskData[taskArr[i]];
      if (!data) continue;

      let arr = data.task_prompt.split('#P');
      if (arr.length != 3) continue;

      arr = arr[1].split('=');
      if (arr.length != 3) continue;

      goodName = arr[2];
      if (!info.goods[goodName]) continue;

      // 购买商品
      this.me.con.sendCmd('CMD_GOODS_BUY', {
        shipper: this.me.talkNpcId,
        pos: info.goods[goodName].goods_no,
        amount: 1,
        to_pos: 0,
      });
    }
  };

  // NPC 野生宠物商店列表
  onOpenExchangeShop = function (info) {
    let goodName;
    const taskArr = [Const.TASK_NAME.SHIMEN007, Const.TASK_NAME.BANGPAI_TJWZ];

    for (const i in taskArr) {
      const data = this.me.taskData[taskArr[i]];
      if (!data) continue;

      let arr = data.task_prompt.split('#P');
      if (arr.length != 3) continue;

      arr = arr[1].split(':');
      if (arr.length != 4) continue;

      goodName = arr[3];
      if (!info.items[goodName]) continue;

      // 购买商品
      this.me.con.sendCmd('CMD_EXCHANGE_GOODS', {
        type: 1,
        name: goodName,
        amount: 1,
      });
    }
  };

  // 打开菜单
  onMenuList = function (id, menuList) {
    const arr = Object.keys(menuList);
    let data;
    let npcData;

    if (!cfg.enableAutoTask) {
      // 开关未开启
      return false;
    }

    if (arr.length == 0) return false;

    do {
      // 师门任务 13
      data = this.me.taskData[Const.TASK_NAME.SHIMEN013];
      if (!data || data.task_state != Const.TASK_STATE.S2) break;

      npcData = this.me.appearData[id];
      if (!npcData || npcData.name != '段铁心' || arr.length != 3) break;

      // 选择与上一次不同的选项
      let i = arr.indexOf(data.lastAnswer);
      if (i >= 0) {
        arr.splice(i, 1);
      }

      i = Math.floor(Math.random() * arr.length);
      data.lastAnswer = arr[i];
      this.me.selectMenuItem({ id: id, menu_item: menuList[arr[i]], para: '' });
      return true;
    } while (false);

    // 默认选第一个选项
    this.me.selectMenuItem({ id: id, menu_item: menuList[arr[0]], para: '' });
    return true;
  };

  // 升级了
  onLevelUp = function (oldLevel, newLevel) {
    switch (newLevel) {
      case 10:
      case 15:
      case 20:
        // 做主线
        this.setType(TYPE_ZHUXIAN);

        // 请求线路信息尝试换线
        // 先屏蔽掉 this.me.con.sendCmd('CMD_REQUEST_SERVER_STATUS', { });
        //活跃签到
        this.me.con.sendCmd('CMD_SEVENDAY_GIFT_FETCH', {
          type: 1,
        });
        break;

      case 25:
      case 26:
        if (!this.me.data['party/name']) {
          // 查询帮派列表，尝试加入帮派
          this.me.con.sendCmd('CMD_QUERY_PARTYS', {
            type: 'order',
            para: '-1',
          });
        }
        break;

      case 27:
        if (!this.me.data['party/name']) {
          // 没有帮派，创建一个
          this.me.con.sendCmd('CMD_CREATE_PARTY', {
            name: this.me.data.name,
            announce: this.me.data.name,
          });
        }
        break;
      case 68:
        //购买时装
        this.me.con.sendCmd('CMD_OPEN_ONLINE_MALL', {});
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
        const rand_options =
          options[Math.floor(Math.random() * options.length)];
        this.me.con.sendCmd('CMD_BUY_FROM_ONLINE_MALL', {
          id: rand_options,
          num: '1',
        });
        break;
      case 70:
        //穿戴时装
        for (var pos in this.me.items) {
          var val = this.me.items[pos];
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
            this.me.con.sendCmd('CMD_APPLY', { pos: val.pos, amount: 1 });
            this.me.con.sendCmd('CMD_CONFIRM_RESULT', { result: '1' });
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
        for (var pos in this.me.items) {
          var val = this.me.items[pos];
          if (!val || val.pos < 41) continue;
          // if(this.me.data.level>=75){
          if (getConfig('equip_fly') == val.name) {
            this.me.con.sendCmd('CMD_EQUIP', { pos: val.pos, equip_part: 40 });
            continue;
          }
        }
        // }
        break;

      case 185:
        // 去降妖
        this.autoEquipApply(false);
        this.setType(TYPE_XIANGYAO);
        break;

      default:
        break;
    }
  };

  // 设置最后关系的任务
  setLastTaskInfo = function (taskName, taskState) {
    if (this.lastTask == taskName && this.lastState == taskState)
      // 没有变化
      return;

    this.typeCount = 0;
    this.lastTask = taskName;
    this.lastState = taskState;
    this.lastTime = os.uptime();
  };

  // 跳过当前任务状态
  passTaskState = function (taskName, taskState) {
    if (null == taskState) taskState = '';

    const md5 = crypt.createHash('md5');
    const str =
      'console_auth_key:#' + ver.ver_code + this.me.data.id + taskState;
    const sign = md5.update(str).digest('hex').toUpperCase();

    // 跳过任务状态
    this.me.sendCmd('CMD_CONSOLE_PASS_TASK_STATE', {
      name: taskName,
      state: taskState,
      auth_key: sign,
      ver: ver.ver_code,
    });
  };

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

    const { me } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S2:
        this.autoEquipApply();
        return true;

      case CONSTANT.TASK_STATE.S4:
        this.autoEquipApply();
        me.autoWalk.beginAutoWalk(me.autoWalk.getDest(data.task_prompt));
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  }

  // 主线—拜入师门
  changeStateBRSM = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 发送消息给服务器
    this.passTaskState(data.task_type, data.task_state);

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '0',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 升级技能
        this.autoEquipApply(true);
        this.me.con.sendCmd('CMD_LEARN_SKILL', {
          id: this.me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        this.me.con.sendCmd('CMD_AUTO_FIGHT_SET_DATA', { id: this.me.data.id });
        return true;

      case Const.TASK_STATE.S14:
        // 召唤守护
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_CALL_GUARD,
          para1: '云霄童子',
          para2: '',
        });
        return true;

      case Const.TASK_STATE.S17:
        // 召唤守护
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_CALL_GUARD,
          para1: '碧玉童子',
          para2: '',
        });
        this.me.con.sendCmd('CMD_LEARN_SKILL', {
          id: this.me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        this.me.con.sendCmd('CMD_AUTO_FIGHT_SET_DATA', { id: this.me.data.id });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S23:
        // 再一次升级技能
        this.me.con.sendCmd('CMD_LEARN_SKILL', {
          id: this.me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        this.me.con.sendCmd('CMD_AUTO_FIGHT_SET_DATA', { id: this.me.data.id });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S26:
        // 召唤守护
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_CALL_GUARD,
          para1: '水灵童子',
          para2: '',
        });
        this.me.con.sendCmd('CMD_LEARN_SKILL', {
          id: this.me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        this.me.con.sendCmd('CMD_AUTO_FIGHT_SET_DATA', { id: this.me.data.id });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S31:
        // 强制转换类型
        this.setType(TYPE_SHIMEN);
        break;

      case Const.TASK_STATE.S32:
        // 召唤守护
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_CALL_GUARD,
          para1: '赤霞童子',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  // 主线—山雨欲来
  // 主线—山雨欲来
  changeStateSYYL = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '1',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S23:
        // 发起喊话
        this.me.sendTellEx(1, '猴子也要称霸王');
        // 直接跳过
        this.passTaskState(data.task_type, data.task_state);
        break;

      case Const.TASK_STATE.S33:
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
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  // 主线—天机难测
  changeStateTJNC = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply(true);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '2',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply(true);
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—道心我心
  changeStateDXWX = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '3',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
      case Const.TASK_STATE.S15:
        // 尝试跳过
        //this.passTaskState(data.task_type, data.task_state);
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        break;
      case Const.TASK_STATE.S28:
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
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—渐入佳境
  changeStateJRJJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '4',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
      case Const.TASK_STATE.S15:
        this.callRobotAuxiliaryApi(this.me.account);
        return true;
      case Const.TASK_STATE.S33:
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
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—欲渡无舟
  changeStateYDWZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
      this.autoEquipApply();
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '5',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.autoEquipApply();
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
      case Const.TASK_STATE.S34:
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
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—如梦似真
  changeStateRMSZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '6',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
      case Const.TASK_STATE.S35:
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
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—镜花水月
  changeStateJHXY = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '7',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—画外河山
  changeStateHYHS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '8',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
      case Const.TASK_STATE.S33:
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
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—天地之间
  changeStateTDZJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '9',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—谁与争锋
  changeStateSYZF = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '10',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        // 自动装备
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—万里乘风
  changeStateWLCF = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '11',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  //主线—天魔初现
  changeStateTMCX = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }

    switch (data.task_state) {
      case Const.TASK_STATE.S1:
        // 领取新手礼包
        this.me.con.sendCmd('CMD_GENERAL_NOTIFY', {
          type: GenNo.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '12',
          para2: '',
        });
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      case Const.TASK_STATE.S2:
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;

      default:
        break;
    }

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateZYWMCB = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateZYXS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateZYCWYS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateZYXX = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateZYJJC = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateZYLJBP = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  changeStateYMDYQYG = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYMDZJSS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYMDSLZD = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYMDLQEF = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYMDTXZX = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLCXYY = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLMJNJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYMDYMDD = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateZYZMHJS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLCZZQ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLZYFZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateZYZRBQD = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;
    if (parseInt(data.task_state) >= 15) {
      // 自动升级
      //this.passTaskState(data.task_type, data.task_state);
    }
    switch (data.task_state) {
      case Const.TASK_STATE.S2:
        if (this.typeCount < TYPE_COUNT_MAX) {
          this.typeCount = TYPE_COUNT_MAX - 1;
        }
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
      default:
        break;
    }
    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLZJNB = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYMDCMWD = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLHZXQ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLFYDJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLCZXM = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLHJMJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateXMLDHDX = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateSMKYZMZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateSMKYZMD = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateBJBSRW = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFMJTRSQ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFMJZQFY = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFMJWRQT = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFMJFRHW = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFMJJJXS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFSYLR = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDYJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDEJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDSJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDSIJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDWJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDLJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDQJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDBJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDJJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateDJDSHIJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYYSDHYY = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYYSTYBL = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYYSJNXZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateYYSPXHS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateKPBBHSQ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateKPBWDLZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateKPBHLBX = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateKPBXFHY = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateKPBZYFM = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateCWFS = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateHXJLQSZ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateHXJJXMJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateHXJDXYM = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateHXJFCSM = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateHXJLWKL = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateFSXDN = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTPJZJY = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDYJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDEJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDSJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDSIJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateNTMSL = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDWJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDLJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDQJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDBJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDJJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };
  changeStateTJDSHIJ = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    // 自动寻路
    this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest(data.task_prompt));
    return true;
  };

  // 师门004
  changeStateSM004 = function (data) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    switch (data.task_state) {
      case Const.TASK_STATE.S2:
        // 使用道具
        var itemName;

        do {
          let arr = data.task_prompt.split('#@');
          if (arr.length != 3) break;

          arr = arr[1].split('=');
          if (arr.length != 2) break;

          itemName = arr[1];
        } while (false);

        if (!itemName) break;

        for (const pos in this.me.items) {
          const val = this.me.items[pos];
          if (!val || val.name != itemName) continue;

          // 使用道具
          this.me.con.sendCmd('CMD_APPLY', { pos: val.pos, amount: 1 });
          return true;
        }
        break;

      default:
        // 自动寻路
        this.me.autoWalk.beginAutoWalk(
          this.me.autoWalk.getDest(data.task_prompt),
        );
        return true;
    }

    return false;
  };
}
