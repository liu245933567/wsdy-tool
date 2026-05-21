import { z } from 'zod';

export const PetInfoPayloadSchema = z.object({
  positionId: z.number().int().optional(),
  /** 等级 */
  level: z.number().int().min(1),
  /** 宠物品种 朱雀 疆良 青蛙 */
  species: z.string(),
  /**
   * 分类
   * 2普通/纪念/其他/精怪/御灵 3变异 4神兽 6鬼卒 7鬼将 8鬼仙 81精怪 82御灵
   * 其中 81精怪 82御灵 为自定义字段非游戏内定义字段 主要用于前端区分表单
   */
  category: z.union([
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(6),
    z.literal(7),
    z.literal(8),
    z.literal(81),
    z.literal(82),
  ]),
  /** 御灵能力阶位等级 */
  abilityLevel: z.number().int().min(2).optional(),
  /** 武学 */
  wuxue: z.number().int().min(0),
  /** 亲密度 */
  intimacy: z.number().int().min(0),
  /** 是否点化 */
  dianhuaed: z.boolean().optional(),
  /** 是否羽化 */
  yvhuaed: z.boolean().optional(),
  /** 是否飞升 */
  feishenged: z.boolean().optional(),
  /** 血量成长 */
  hpGrowth: z.number().int(),
  /** 法力成长 */
  mpGrowth: z.number().int(),
  /** 速度成长 */
  speedGrowth: z.number().int(),
  /** 物攻成长 */
  attackGrowth: z.number().int(),
  /** 法攻成长 */
  magicAttackGrowth: z.number().int(),
  /** 血量幻化次数 */
  hphuanhuaCount: z.number().int().min(1).optional(),
  /** 速度幻化次数 */
  speedhuanhuaCount: z.number().int().min(1).optional(),
  /** 法力幻化次数 */
  mphuanhuaCount: z.number().int().min(1).optional(),
  /** 物攻幻化次数 */
  attackhuanhuaCount: z.number().int().min(1).optional(),
  /** 法攻幻化次数 */
  magicAttackhuanhuaCount: z.number().int().min(1).optional(),
  /** 强化等级 */
  strengthen: z.number().int().min(1).optional(),
  /** 宠物技能 */
  skills: z
    .object({
      skillName: z.string().min(4),
      skillLevel: z.number().int().min(1),
    })
    .array()
    .optional(),
});

export type PetInfoPayloadSchema = z.infer<typeof PetInfoPayloadSchema>;

export const GetPetListApiRes = z.object({
  pets: PetInfoPayloadSchema.array(),
  content: z.string(),
});

export type GetPetListApiRes = z.infer<typeof GetPetListApiRes>;

export const EditPetInfoApiReq = z.object({
  gid: z.string(),
  positionId: z.number(),
  payload: PetInfoPayloadSchema,
});

export type EditPetInfoApiReq = z.infer<typeof EditPetInfoApiReq>;

export const AddPetApiReqSchema = z.object({
  gid: z.string(),
  pets: PetInfoPayloadSchema.array().min(1),
});

export type AddPetApiReqSchema = z.infer<typeof AddPetApiReqSchema>;

/**
 * 添加娃娃请求参数
 */
export const AddChildDataSchema = z.object({
  speedShape: z.number().int().min(1),
  manaShape: z.number().int().min(1),
  lifeShape: z.number().int().min(1),
  magShape: z.number().int().min(1),
  phyShape: z.number().int().min(1),
  /** 是否飞升 */
  ascension: z.union([z.literal(1), z.literal(undefined)]),
  /** 玩具 */
  toys: z
    .object({
      toyName: z.string().min(1),
      toyValue: z.number().int().min(1),
    })
    .array()
    .optional(),
  parentRoleGid: z.string(),
  xinfacanjuan: z.number().int().min(1),
  daofacanjuan: z.number().int().min(1),
  clazz: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  houseId: z.string(),
  intimacy: z.number().int().min(1),
  /** 悟性 */
  comprehension: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  /** 性格 */
  personality: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  childId: z.string(),
  /** 成长金库 */
  expool: z.number().int().min(1),
  childName: z.string().min(1),
  gender: z.union([z.literal(1), z.literal(2)]),
});

export type AddChildDataSchema = z.infer<typeof AddChildDataSchema>;

export const EditAddChildDataSchema = AddChildDataSchema.omit({
  houseId: true,
  childId: true,
  parentRoleGid: true,
});

export type EditAddChildDataSchema = z.infer<typeof EditAddChildDataSchema>;

/** 统一宠物武学配置 */
export const UnifiedWuxueConditionSchema = z.object({
  force: z.boolean().optional(),
  conditions: z
    .object({
      levelStart: z.number().int().min(1),
      levelEnd: z.number().int().min(1),
      wuxue: z.number().int().min(1),
    })
    .array()
    .min(1),
});

export type UnifiedWuxueConditionSchema = z.infer<typeof UnifiedWuxueConditionSchema>;
