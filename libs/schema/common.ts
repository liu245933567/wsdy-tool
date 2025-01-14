import { z } from 'zod';

export const ApiTplSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
});

export const TableSearchSchema = z.object({
  pageSize: z.number().default(10),
  page: z.number().default(1),
});

export type TableSearchSchema = z.infer<typeof TableSearchSchema>;

export const ListResCommonSchema = <T extends z.ZodType>(itemSchema: T) =>
  z.object({
    data: z.array(itemSchema),
    total: z.number(),
  });
