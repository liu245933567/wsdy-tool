import crypto from 'crypto';
import { publicProcedure } from '../trpc';
import { z } from 'zod'; 

class DesUtil {
  static DES_KEY = Buffer.from('548711fd', 'utf8'); // 原始的 DES 密钥

  // 生成适用于 3DES 的 16 字节密钥
  static get3DESKey() {
    // 将原始 8 字节密钥重复两次，构造 16 字节密钥
    return Buffer.concat([this.DES_KEY, this.DES_KEY]); // 16 字节密钥
  }

  // 解密方法
  static decrypt(str: string) {
    return this.decrypt3DES(Buffer.from(str, 'hex'), this.get3DESKey());
  }

  // 3DES解密方法
  static decrypt3DES(str: Buffer, key: Buffer) {
    const decipher = crypto.createDecipheriv('des-ede', key, null); // 使用 3DES (des-ede) 模式
    let decrypted = decipher.update(str);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString('utf8'); // 转换为字符串
  }

  // 加密方法
  static encrypt(str: string) {
    return this.encrypt3DES(str, this.get3DESKey()).toString('hex'); // 返回 hex 格式的密文
  }

  // 3DES加密方法
  static encrypt3DES(str: string, key: Buffer) {
    const cipher = crypto.createCipheriv('des-ede', key, null); // 使用 3DES (des-ede) 模式
    let encrypted = cipher.update(str, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return encrypted;
  }
}

export const toolRouter = {
  sdk: {
    decrypt: publicProcedure
      .input(
        z.object({
          encodeText: z.string().min(100, { message: '请检查密文是否正确' }),
        }),
      )
      .mutation(({ input }) => {
        return {
          data: DesUtil.decrypt(input.encodeText),
        };
      }),

    encrypt: publicProcedure
      .input(
        z.object({
          decodeText: z.string().min(100, { message: '请检查明文是否正确' }),
        }),
      )
      .mutation(({ input }) => {
        return {
          data: DesUtil.encrypt(input.decodeText),
        };
      }),
  },
};
