import crypto from 'node:crypto';
import os from 'node:os';

import type { DummyClient } from './client';
import type { MessageData } from './pack';
import type { TaskData } from './types';
import { CONFIG, CONSTANT, GEN_NO, VERSION } from './constant';
import { ClientModule } from './module';
import { no } from './pack';

const TYPE_COUNT_MAX = 6;
const TYPE_ZHUXIAN = 'zhuxian';
const TYPE_SHIMEN = 'shimen';
const TYPE_BANGPAI = 'bangpai';
const TYPE_CHUBAO = 'chubao';
const TYPE_XIANGYAO = 'xiangyao';

const TYPE_TRANSFORM: Record<string, string> = {
  zhuxian: TYPE_SHIMEN,
  shimen: TYPE_CHUBAO,
  chubao: TYPE_BANGPAI,
  bangpai: TYPE_XIANGYAO,
  xiangyao: TYPE_ZHUXIAN,
};

/** 主线任务 */
export class Instruction extends ClientModule {
  lastTime = os.uptime();
  lastTask = '';
  lastState = '';
  xyChatTime = this.lastTime;
  xySwitchTime = this.lastTime;

  type = '';
  typeLastTime = 0;
  typeCount = 0;

  taskPromptTimer: NodeJS.Timeout | null = null;

  constructor(parent: DummyClient) {
    super(parent);
    this.setType(TYPE_ZHUXIAN);
    //setInterval(this.wabao.bind(this), 5000);
    //十秒
    this.setInterval(this.onInterval0.bind(this), 10 * 1000);
    // 半分钟执行一次
    // setInterval(this.onInterval2.bind(this), 30000);
    // 半分钟执行一次
    this.setInterval(this.onInterval.bind(this), 30 * 1000);
    // 喊话定时
    this.setInterval(this.onInterval3.bind(this), 30 * 1000);
    // setInterval(this.test.bind(this), 1000);
  }

  /** 设置类型 */
  setType(type: string) {
    if (type == this.type) return;

    const { connection } = this.parent.modules;

    if (connection && type !== TYPE_XIANGYAO) {
      // 离开队伍
      connection.sendCmd(no.CMD_QUIT_TEAM, {});

      // 取消匹配
      connection.sendCmd(no.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_CANCEL_MATCH_MEMBER,
        para1: '',
        para2: '',
      });
    }

    this.type = type;
    this.typeCount = 0;
    this.typeLastTime = os.uptime();

    if (connection) {
      // 开启驱魔香
      connection.sendCmd(no.CMD_GENERAL_NOTIFY, {
        type: GEN_NO.NOTIFY_OPEN_EXORCISM,
        para1: '',
        para2: '',
      });
    }

    this.setLastTaskInfo(CONSTANT.TASK_NAME.SHIMEN, CONSTANT.TASK_STATE.S0);
    this.autoEquipApply();
  }

  onInterval0() {
    const { connection } = this.parent.modules;

    // 请求归队
    // connection.sendCmd(no.CMD_RETURN_TEAM, {});
    // 确认请求
    connection.sendCmd(no.CMD_CONFIRM_RESULT, { result: '1' });
    //同意请求
    connection.sendCmd(no.CMD_GENERAL_NOTIFY, {
      type: GEN_NO.NOTIFY_TEAM_ASK_AGREE,
      para1: '',
      para2: '',
    });
  }
  onInterval3() {
    const { me } = this.parent.modules;
    const { genWorldChat, worldChatOn } = this.parent.clusterContext;

    // 获取随机数
    if (me.data.level >= 70 && worldChatOn && genWorldChat) {
      const msg = genWorldChat();
      // 发起喊话
      me.sendTellEx(2, msg.content);
    }
  }

  // onInterval2() {
  //     if(this.me.data.level>=45){
  //     this.me.con.sendCmd("CMD_CONFIRM_RESULT", { result: "1" });
  //     //购买如意
  //     this.me.con.sendCmd('MSG_BUY_SHUADAO_RUYI_POINT', {
  //         num  : cfg.buy_ruoyi_num,
  //     });
  //     //打开如意
  //     this.me.con.sendCmd('CMD_SET_SHUADAO_RUYI_STATE', {
  //         type  : 1,
  //     });
  // }
  //     }
  // 定时触发
  onInterval() {
    const { me, connection: con } = this.parent.modules;

    // 抽奖好礼
    // if(this.me.data.level>=74){
    // this.me.con.sendCmd('CMD_NEW_LOTTERY_DRAW', {
    //     type  : 1,
    //     });
    // }

    // 查询帮派列表，尝试加入帮派
    if (!me.data['party/name']) {
      con.sendCmd(no.CMD_QUERY_PARTYS, {
        type: 'order',
        para: '-1',
      });
    }

    if (!CONFIG.enableAutoTask) {
      // 开关未开启
      return;
    }

    if (!con?.getConnectGS()) {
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
        con.sendCmd(no.CMD_REFRESH_TASK_LOG, { name: taskType });
      }
    }

    this.onTaskPrompt(me.taskData);
  }

  /** 进行降妖 */
  onXiangyaoPrompt(_data: unknown) {
    const { me, connection: con, autoWalk } = this.parent.modules;

    const member = me.teamData[me.data.id];

    if (me.data.level < 45) {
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

    let levelType = 2;
    if (me.data.level >= 80) {
      levelType = 3;
    }
    if (
      !member &&
      (2 != me.teamMatchData.state || 2 != me.teamMatchData.type)
    ) {
      // 没有组队并且不在匹配中
      if (Math.random() < 0.2) {
        //十分之二得概率作为队长
        // 以队长身份
        me.teamMatchTeam(levelType);
      } else {
        me.teamMatchMember(levelType);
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
      if (10 != me.teamMatchData.state) me.teamMatchMember(2);
      else me.teamMatchTeam(2);

      return true;
    }

    val = me.taskData[CONSTANT.TASK_NAME.XIANGYAO];

    if (!val || val.task_state != CONSTANT.TASK_STATE.S1) {
      if (member && member.index == 0) {
        if (os.uptime() - this.xySwitchTime >= 600) {
          // 请求线路信息尝试换线
          con.sendCmd(no.CMD_REQUEST_SERVER_STATUS, {});
          this.xySwitchTime = os.uptime();
        }
        if (me.data.level >= 80) {
          // 需要去接降妖任务
          autoWalk.beginAutoWalk(
            autoWalk.getDest('与#P陆压真人|M=【伏魔】降拿妖怪#P对话'),
          );
        } else {
          // this.me.autoWalk.beginAutoWalk(this.me.autoWalk.getDest('与#P陆压真人|M=【伏魔】降拿妖怪#P对话'));
          // 需要去接降妖任务
          autoWalk.beginAutoWalk(
            autoWalk.getDest('与#P通灵道人|M=【降妖】降拿妖怪#P对话'),
          );
        }

        if (teamArr.length < 5 && 2 != me.teamMatchData.state) {
          // 开始匹配
          con.sendCmd(no.CMD_START_MATCH_TEAM_LEADER, {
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

  onTaskPrompt(_data: MessageData<no.MSG_TASK_PROMPT>) {
    if (!CONFIG.enableAutoTask) {
      // 开关未开启
      return false;
    }

    if (this.taskPromptTimer) {
      this.clearTimeout(this.taskPromptTimer);
      this.taskPromptTimer = null;
    }

    this.taskPromptTimer = this.setTimeout(
      this.onTaskPromptCb.bind(this),
      CONFIG.delayAutoTask,
    );
    return true;
  }

  // 任务数据发生变化
  onTaskPromptCb() {
    let flag = false;
    const { me, autoWalk } = this.parent.modules;

    if (!me.data.id || !me.data.name) {
      this.logger.error('[onTaskPrompt] 缺少 id 或者名字');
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
            // 转入做师门
            flag = true;
            this.setType(TYPE_SHIMEN);
            if (this.typeCount < TYPE_COUNT_MAX) {
              this.typeCount = TYPE_COUNT_MAX - 1;
            }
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
        if (!tempObj || parseInt(tempObj[1]) > 15)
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
        this.setType(TYPE_CHUBAO);
      } else {
        autoWalk.beginAutoWalk(
          autoWalk.getDest('#P帮派总管|M=【帮派任务】扫荡帮派任务#P'),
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
    me.GoXiangYao();
    return false;
  }

  // NPC 商店列表
  onGoodsList(info: MessageData<no.MSG_GOODS_LIST>) {
    let goodName;
    const taskArr = [
      CONSTANT.TASK_NAME.SHIMEN001,
      CONSTANT.TASK_NAME.BANGPAI_SJYP,
    ];

    const { me, connection: con } = this.parent.modules;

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
      con.sendCmd(no.CMD_GOODS_BUY, {
        shipper: me.talkNpcId,
        pos: info.goods[goodName].goods_no,
        amount: 1,
        to_pos: 0,
      });
    }
  }

  // NPC 野生宠物商店列表
  onOpenExchangeShop(info: MessageData<no.MSG_OPEN_EXCHANGE_SHOP>) {
    let goodName;
    const { me, connection: con } = this.parent.modules;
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
      con.sendCmd(no.CMD_EXCHANGE_GOODS, {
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
    const { me, connection: con } = this.parent.modules;
    const { mailPet, warPet, ridePet, equipFly, mailName, vipType, mailEquip } =
      this.parent.clusterContext;
    switch (newLevel) {
      case 10:
      case 15:
      case 20:
        // 做主线
        this.setType(TYPE_ZHUXIAN);
        //关闭装备查看
        con.sendCmd(no.CMD_SET_SETTING, {
          key: 'refuse_look_equip',
          value: 1,
        });
        //活跃签到
        con.sendCmd(no.CMD_SEVENDAY_GIFT_FETCH, {
          type: 1,
        });
        break;
      case 21:
      case 22:
        me.receiveCurrentMail(mailPet);
        for (const idx in me.pets) {
          const val = me.pets[idx];
          // if( cfg.War_pet == val.name){
          if (warPet === val.name) {
            con.sendCmd(no.CMD_SELECT_CURRENT_PET, {
              id: val.id,
              pet_status: 1,
            });
            //宠物加点  con体质 wiz灵力 str力量 dex敏捷 自动加点选择
            con.sendCmd(no.CMD_SET_RECOMMEND_ATTRIB, {
              petId: val.id,
              con: 0,
              wiz: 0,
              str: 4,
              dex: 0,
            });
          }
          // if(cfg.Ride_pet == val.name){
          if (ridePet === val.name) {
            con.sendCmd(no.CMD_SELECT_CURRENT_MOUNT, { petId: val.id });
          }
        }
        break;
      case 23:
        // this.me.receiveCurrentMail(cfg.mail_name)
        me.receiveCurrentMail(mailName);
        // this.me.buyVip(cfg.vip_type)
        me.buyVip(vipType);
        break;
      case 68:
        //购买时装
        con.sendCmd(no.CMD_OPEN_ONLINE_MALL, {});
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
        con.sendCmd(no.CMD_BUY_FROM_ONLINE_MALL, {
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
            con.sendCmd(no.CMD_APPLY, { pos: val.pos, amount: 1 });
            con.sendCmd(no.CMD_CONFIRM_RESULT, { result: '1' });
            continue;
          }
        }
        break;
      case 71:
      case 72:
      case 73:
        //领取装备邮件
        // this.me.receiveCurrentMail(cfg.mail_equip)
        me.receiveCurrentMail(mailEquip);
        //穿戴装备
        for (const pos in me.items) {
          const val = me.items[pos];
          if (!val || val.pos < 41) continue;
          // if(this.me.data.level>=70 && this.me.data.level<=73){
          if (
            '暴雨梨花枪' == val.name ||
            '流云扇' == val.name ||
            '晃金锤' == val.name ||
            '追魂剑' == val.name ||
            '幽冥鬼爪' == val.name
          ) {
            con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 1 });
          }
          if ('乾坤冠' == val.name || '鱼丸冠' == val.name) {
            con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 2 });
          }
          if ('八卦衣' == val.name || '狐皮袄' == val.name) {
            con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 3 });
          }
          if ('疾风履' == val.name) {
            con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 10 });
          }
        }
        // }
        break;
      case 74:
      case 75:
      case 76:
        // 使用飞行器
        for (const pos in me.items) {
          const val = me.items[pos];
          if (!val || val.pos < 41) continue;
          // if(this.me.data.level>=75){
          if (equipFly === val.name) {
            con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 40 });
            continue;
          }
        }
        // }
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

    const { me, connection: con } = this.parent.modules;

    const md5 = crypto.createHash('md5');
    const str =
      'console_auth_key:#' + VERSION.ver_code + me.data.id + taskState;
    const sign = md5.update(str).digest('hex').toUpperCase();

    // 跳过任务状态
    con.sendCmd(no.CMD_CONSOLE_PASS_TASK_STATE, {
      name: taskName,
      state: taskState,
      auth_key: sign,
      ver: VERSION.ver_code,
    });
  }

  // 自动穿装备使用道具
  autoEquipApply() {
    const { me, connection: con } = this.parent.modules;
    let equipWrist;

    for (const pos in me.items) {
      const val = me.items[pos];
      if (!val || val.pos < 41) continue;

      if ('血池' == val.name || '灵池' == val.name || '驯兽诀' == val.name) {
        // 使用道具
        con.sendCmd(no.CMD_APPLY, { pos: val.pos, amount: 1 });
        continue;
      }

      if (null == val.equip_type) {
        // 不需要装备
        continue;
      }

      if (6 == val.equip_type) {
        // 首饰
        if (equipWrist) {
          con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 7 });
        } else {
          con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 6 });
          con.sendCmd(no.CMD_EQUIP, { pos: val.pos, equip_part: 7 });
          equipWrist = true;
        }
      } else {
        // 装备
        con.sendCmd(no.CMD_EQUIP, {
          pos: val.pos,
          equip_part: val.equip_type,
        });
      }
    }
  }

  // 主线—浮生若梦
  changeStateFSRM(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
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

    const { me, connection: con, autoWalk } = this.parent.modules;

    // 发送消息给服务器
    this.passTaskState(data.task_type, data.task_state);

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_FETCH_NEWBIE_GIFT,
          para1: '0',
          para2: '',
        });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S2:
        // 升级技能
        this.autoEquipApply();
        con.sendCmd(no.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.sendCmd(no.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        return true;

      case CONSTANT.TASK_STATE.S14:
        // 召唤守护
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '云霄童子',
          para2: '',
        });
        return true;

      case CONSTANT.TASK_STATE.S17:
        // 召唤守护
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '碧玉童子',
          para2: '',
        });
        con.sendCmd(no.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.sendCmd(no.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S23:
        // 再一次升级技能
        con.sendCmd(no.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.sendCmd(no.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S26:
        // 召唤守护
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
          type: GEN_NO.NOTIFY_CALL_GUARD,
          para1: '水灵童子',
          para2: '',
        });
        con.sendCmd(no.CMD_LEARN_SKILL, {
          id: me.data.id,
          skill_no: 501,
          up_level: 20,
        });
        con.sendCmd(no.CMD_AUTO_FIGHT_SET_DATA, { id: me.data.id });
        autoWalk.beginAutoWalk(autoWalk.getDest(data.task_prompt));
        return true;

      case CONSTANT.TASK_STATE.S31:
        // 强制转换类型
        this.setType(TYPE_SHIMEN);
        break;

      case CONSTANT.TASK_STATE.S32:
        // 召唤守护
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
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
  changeStateSYYL(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    const { me, connection: con, autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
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

    const { connection: con, autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S1:
        // 领取新手礼包
        con.sendCmd(no.CMD_GENERAL_NOTIFY, {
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

  // 师门004
  changeStateSM004(data: TaskData) {
    if (!data.task_prompt || !data.task_state || '' == data.task_state)
      return false;

    const { me, connection: con, autoWalk } = this.parent.modules;

    switch (data.task_state) {
      case CONSTANT.TASK_STATE.S2:
        // 使用道具
        // eslint-disable-next-line no-case-declarations
        let itemName;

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
          con.sendCmd(no.CMD_APPLY, { pos: val.pos, amount: 1 });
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
