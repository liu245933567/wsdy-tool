import { z } from 'zod';

export const DummyConfigSchema = z.object({
  defaultAccountPrefix: z.string().min(1),
  defaultPassword: z.string().min(1),
  accountMax: z.number().int().min(1),
  worldChatOn: z.boolean().optional(),
  debugOn: z.boolean().optional(),
  mailName: z.string().min(1),
  mailEquip: z.string().min(1),
  mailPet: z.string().min(1),
  warPet: z.string().min(1),
  ridePet: z.string().min(1),
  equipFly: z.string().min(1),
  vipType: z.number().int().min(1).max(3),
  worldTeam: z.string().min(1),
});

export type DummyConfigSchema = z.infer<typeof DummyConfigSchema>;

export const RegisterDummySchema = z.object({
  gid: z.string().optional(),
  roleName: z.string().optional(),
  account: z.string(),
  password: z.string(),
  immediatelyRun: z.boolean().optional(),
  autoLogin: z.boolean().optional(),
  defaultGender: z.number().int().optional(),
  defaultPolar: z.number().int().optional(),
});

export type RegisterDummySchema = z.infer<typeof RegisterDummySchema>;

export const BatchGenerateDummySchema = z.object({
  accountNum: z.number().int().min(1),
  defaultGender: z.union([z.literal(1), z.literal(2)]).optional(),
  defaultPolar: z
    .union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
    ])
    .optional(),
});

export type BatchGenerateDummySchema = z.infer<typeof BatchGenerateDummySchema>;
