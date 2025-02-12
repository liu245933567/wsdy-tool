import { z } from 'zod';

export const DummyConfigSchema = z.object({
  debugOn: z.boolean().optional(),
  mailName: z.string(),
  mailEquip: z.string(),
  mailPet: z.string(),
  warPet: z.string(),
  ridePet: z.string(),
  equipFly: z.string(),
  vipType: z.number(),
  worldTeam: z.array(z.string()),
});

export type DummyConfigSchema = z.infer<typeof DummyConfigSchema>;
