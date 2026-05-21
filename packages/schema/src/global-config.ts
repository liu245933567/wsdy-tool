import { z } from 'zod';
import { WdServerConfigNextSchema } from './config';

/**
 * 全局配置
 */
export const GlobalConfig = z.object({
  /** 服务器配置列表 */
  serevrConfigList: WdServerConfigNextSchema.array().min(1),
  /** 当前使用的服务器配置 ID */
  currentSerevrConfigId: z.string(),
});

export type GlobalConfig = z.infer<typeof GlobalConfig>;
