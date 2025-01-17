import { z } from "zod";

export const sendRegistrationCodeSchema = z.object({
  agree: z.boolean(),
  email: z.string().email(),
});

export type SendRegistrationCode = z.infer<typeof sendRegistrationCodeSchema>;

export const verifySchema = z
  .object({
    email: z.string().email(),
    password: z
      .string()
      .min(8, { message: "密码至少8位" })
      .max(64, { message: "密码最多64位" }),
    confirmPassword: z.string().min(1),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "密码不一致",
    path: ["confirmPassword"],
  });

export type Verify = z.infer<typeof verifySchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, { message: "Password can not be empty." }),
});

export type LoginReq = z.infer<typeof loginSchema>;

/**
 * 用户认证信息
 */
export interface UserAuthInfo {
  id: string;
  phone: string;
  name: string;
  avatar: string;
}
