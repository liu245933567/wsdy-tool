import type { Verify } from "@wdt/schema";
import type { SVGProps } from "react";
import type { SubmitHandler } from "react-hook-form";
import React from "react";
import { trpc } from "@/trpc";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@iconify/react";
import { Button, Input, Link as UiLink } from "@nextui-org/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { verifySchema } from "@wdt/schema";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};
export const Route = createFileRoute("/auth/reg")({
  component: RouteComponent,
});

function RouteComponent() {
  const [isVisible, setIsVisible] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Verify>({
    resolver: zodResolver(verifySchema),
  });

  const toggleVisibility = () => setIsVisible(!isVisible);

  const registerMutation = trpc.user.register.useMutation();

  const onSubmit: SubmitHandler<Verify> = async (data) => {
    try {
      await registerMutation.mutateAsync(data);
      toast.success("注册成功");
    } catch (e) {
      toast.error(`注册失败: ${(e as Error).message}`);
    }
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 p-4">
      <div className="w-full text-left">
        <p className="pb-2 text-xl font-medium">欢迎使用</p>
        <p className="text-small text-default-500">注册之后可以开始您的操作</p>
      </div>

      <form
        className="flex w-full flex-col gap-3"
        onSubmit={handleSubmit(onSubmit)}
      >
        <Input
          label="邮箱地址"
          placeholder="输入您的的邮箱"
          type="email"
          variant="underlined"
          {...register("email")}
        />
        <Input
          endContent={
            <button type="button" onClick={toggleVisibility}>
              {isVisible ? (
                <Icon
                  className="pointer-events-none text-2xl text-default-400"
                  icon="solar:eye-closed-linear"
                />
              ) : (
                <Icon
                  className="pointer-events-none text-2xl text-default-400"
                  icon="solar:eye-bold"
                />
              )}
            </button>
          }
          label="密码"
          placeholder="输入您的密码"
          type={isVisible ? "text" : "password"}
          variant="underlined"
          {...register("password")}
        />
        <Input
          endContent={
            <button type="button" onClick={toggleVisibility}>
              {isVisible ? (
                <Icon
                  className="pointer-events-none text-2xl text-default-400"
                  icon="solar:eye-closed-linear"
                />
              ) : (
                <Icon
                  className="pointer-events-none text-2xl text-default-400"
                  icon="solar:eye-bold"
                />
              )}
            </button>
          }
          label="再次确认密码"
          placeholder="输入您的密码"
          type={isVisible ? "text" : "password"}
          variant="underlined"
          {...register("confirmationCode")}
        />
        <Button
          color="primary"
          className="mt-4"
          type="submit"
          isLoading={isSubmitting}
        >
          确认注册
        </Button>
      </form>

      <p className="text-center text-small">
        我已有帐号,&nbsp;
        <UiLink
          to="/auth/login"
          routerOptions={{ replace: true }}
          size="sm"
          as={Link}
        >
          去登录
        </UiLink>
      </p>
    </div>
  );
}
