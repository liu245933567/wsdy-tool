import crypto from "crypto";
import iconv from "iconv-lite";

export { getMonorepoRoot } from "./monorepo";

/**
 * 将 GB2312 转换为 UTF-16
 * @param text
 * @returns
 */
export function decodeGb2312(text: string) {
  return iconv.decode(Buffer.from(text, "binary"), "gb2312");
}

/**
 * 将 UTF-16 转换为 GB2312
 * @param text
 * @returns
 */
export function encodeToGb2312(text: string) {
  return iconv.encode(text, "gb2312").toString("binary");
}

/**
 * 生成 checksum
 * @param data 需要计算校验和的数据，utf-8编码的字符串
 * @param adler 初始的校验和值，通常是先前计算的结果
 */
export function genChecksum(data: string, adler = 1) {
  const bu = iconv.encode(data, "gbk");

  let s1 = adler & 65535;
  let s2 = (adler >> 16) & 65535;
  const arr = bu.toString("hex").match(/.{1,2}/g);

  arr?.forEach((i) => {
    s1 = (s1 + parseInt(i, 16)) % 65521;
    s2 = (s2 + s1) % 65521;
  });

  let nSeed = (s2 << 16) | s1;

  nSeed = nSeed ^ parseInt("AB7932CF", 16);

  let $num = nSeed & 0xffffffff;
  const $p = $num >> 31;

  if ($p == 1) {
    $num = $num - 1;
    $num = ~$num;
    $num = $num & 0xffffffff;
    return $num * -1;
  } else {
    return $num;
  }
}

/**
 * 生成随机 ID  66AC5D413D2189000101
 * @returns
 */
export function genRandomId() {
  return crypto.randomBytes(10).toString("hex").toUpperCase();
}

/**
 * 生成指定长度的随机字符串
 * @param length
 */
export function genRandomString(length: number) {
  const thousandCharacters =
    "天地玄黄宇宙洪荒日月盈昃辰宿列张寒来暑往秋收冬藏闰馀成岁律吕调阳云腾致雨露结为霜金生丽水玉出昆冈剑号巨阙珠称夜光果珍李柰菜重芥姜海咸河淡鳞潜羽翔龙师火帝鸟官人皇始制文字乃服衣裳推位让国有虞陶唐吊民伐罪周发殷汤坐朝问道垂拱平章爱育黎首臣伏戎羌遐迩一体率宾归王鸣凤在树白驹食场化被草木赖及万方盖此身发四大五常恭惟鞠养岂敢毁伤女慕贞洁男效才良知过必改得能莫忘罔谈彼短靡恃己长信使可覆器欲难量墨悲丝染诗赞羔羊景行维贤克念作圣德建名立形端表正空谷传声虚堂习听祸因恶积福缘善庆尺璧非宝寸阴是竞资父事君曰严与敬孝当竭力忠则尽命临深履薄夙兴温凊似兰斯馨如松之盛川流不息渊澄取映容止若思言辞安定笃初诚美慎终宜令荣业所基籍甚无竟学优登仕摄职从政存以甘棠去而益咏乐殊贵贱礼别尊卑上和下睦夫唱妇随外受傅训入奉母仪诸姑伯叔犹子比儿孔怀兄弟同气连枝交友投分切磨箴规仁慈隐恻造次弗离节义廉退颠沛匪亏性静情逸心动神疲守真志满逐物意移坚持雅操好爵自縻都邑华夏东西二京背邙面洛浮渭据泾宫殿盘郁楼观飞惊图写禽兽画彩仙灵丙舍傍启甲帐对楹肆筵设席鼓瑟吹笙升阶纳陛弁转疑星右通广内左达承明既集坟典亦聚群英杜稿钟隶漆书壁经府罗将相路侠槐卿户封八县家给千兵高冠陪辇驱毂振缨世禄侈富车驾肥轻策功茂实勒碑刻铭磻溪伊尹佐时阿衡奄宅曲阜微旦孰营桓公匡合济弱扶倾绮回汉惠说感武丁俊乂密勿多士寔宁晋楚更霸赵魏困横假途灭虢践土会盟何遵约法韩弊烦刑起翦颇牧用军最精宣威沙漠驰誉丹青九州禹迹百郡秦并岳宗泰岱禅主云亭雁门紫塞鸡田赤城昆池碣石钜野洞庭旷远绵邈岩岫杳冥治本于农务兹稼穑俶载南亩我艺黍稷税熟贡新劝赏黜陟孟某敦素史鱼秉直庶几中庸劳谦谨敕聆音察理鉴貌辨色贻厥嘉猷勉其祗植省躬讥诫宠增抗极殆辱近耻林皋幸即两疏见机解组谁逼索居闲处沉默寂寥陈根委翳落叶飘摇游鹍独运凌摩绛霄耽读玩市寓目囊箱易輶攸畏属耳垣墙具膳餐饭适口充肠饱饫烹宰饥厌糟糠亲戚故旧老少异粮妾御绩纺侍巾帷房纨扇员洁银烛炜煌昼眠夕寐蓝笋象床弦歌酒宴接杯举觞矫手顿足悦豫且康嫡后嗣续祭祀烝尝稽颡再拜悚惧恐惶笺牒简要顾答审详骸垢想浴执热愿凉驴骡犊特骇跃超骧诛斩贼盗捕获叛亡布射僚丸嵇琴阮啸恬笔伦纸钧巧任钓释纷利俗并皆佳妙毛施淑姿工嚬妍笑年矢每催曦晖朗曜璇玑悬斡晦魄环照指薪修祜永绥吉劭矩步引领俯仰廊庙束带矜庄徘徊瞻眺孤陋寡闻愚蒙等诮谓语助者焉哉乎也";

  if (thousandCharacters.length < 3) {
    throw new Error("千字文内容不足，无法选出三个字");
  }

  const indices = new Set<number>();

  while (indices.size < length) {
    indices.add(Math.floor(Math.random() * thousandCharacters.length));
  }

  const randomCharacters = Array.from(indices)
    .map((index) => thousandCharacters[index])
    .join("");

  return randomCharacters;
}
