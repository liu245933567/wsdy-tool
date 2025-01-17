import type { LoginReq } from "@wdt/schema";
import type { SVGProps } from "react";
import type { SubmitHandler } from "react-hook-form";
import React from "react";
import { trpc } from "@/trpc";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@iconify/react";
import { Button, Input, Link as UiLink } from "@nextui-org/react";
import { createLazyFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { loginSchema } from "@wdt/schema";
import { useCookieState } from "ahooks";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};
export const Route = createLazyFileRoute("/auth/login")({
  component: RouteComponent,
});

function RouteComponent() {
  const [isVisible, setIsVisible] = React.useState(false);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const navigate = useNavigate();

  const [, setCookie] = useCookieState("authorization", {
    expires: 60 * 60 * 24 * 7,
    path: "/",
  });

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginReq>({
    resolver: zodResolver(loginSchema),
  });

  const loginMutation = trpc.user.login.useMutation({
    onSuccess: (data) => {
      toast.success("注册成功");
      setCookie(data.authorization);
      void navigate({ to: "/" });
    },
    onError: (error) => {
      toast.error(`注册失败: ${error.message}`);
    },
  });

  const onSubmit: SubmitHandler<LoginReq> = (data) =>
    loginMutation.mutateAsync(data);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 p-4">
      <div className="w-full text-left">
        <p className="pb-2 text-xl font-medium">欢迎使用</p>
        <p className="text-small text-default-500">登录之后可以开始您的操作</p>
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
        <Button
          color="primary"
          className="mt-4"
          type="submit"
          isLoading={isSubmitting}
        >
          登录
        </Button>
      </form>

      <p className="text-center text-small">
        需要创建一个新账号?&nbsp;
        <UiLink
          to="/auth/reg"
          routerOptions={{ replace: true }}
          size="sm"
          as={Link}
        >
          注册
        </UiLink>
      </p>
    </div>
  );
}
