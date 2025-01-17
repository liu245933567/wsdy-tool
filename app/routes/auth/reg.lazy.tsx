import type { Verify } from "@wdt/schema";
import type { SVGProps } from "react";
import type { SubmitHandler } from "react-hook-form";
import React from "react";
import { trpc } from "@/trpc";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@iconify/react";
import { Button, Input } from "@nextui-org/react";
import { createLazyFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { verifySchema } from "@wdt/schema";
import { useCookieState } from "ahooks";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number;
};
export const Route = createLazyFileRoute("/auth/reg")({
  component: RouteComponent,
});

function RouteComponent() {
  const [isVisible, setIsVisible] = React.useState(false);

  const [, setCookie] = useCookieState("authorization", {
    expires: 60 * 60 * 24 * 7,
    path: "/",
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Verify>({
    resolver: zodResolver(verifySchema),
  });

  const navigate = useNavigate();

  const toggleVisibility = () => setIsVisible(!isVisible);

  const registerMutation = trpc.user.register.useMutation({
    onSuccess: (data) => {
      toast.success("注册成功");
      setCookie(data.authorization);
      void navigate({ to: "/" });
    },
    onError: (error) => {
      toast.error(`注册失败: ${error.message}`);
    },
  });

  const onSubmit: SubmitHandler<Verify> = (data) =>
    registerMutation.mutateAsync(data);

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
          isInvalid={Boolean(errors.email)}
          errorMessage={errors.email?.message}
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
          isInvalid={Boolean(errors.password)}
          errorMessage={errors.password?.message}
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
          label="确认密码"
          placeholder="再次输入您的密码"
          type={isVisible ? "text" : "password"}
          variant="underlined"
          isInvalid={Boolean(errors.confirmPassword)}
          errorMessage={errors.confirmPassword?.message}
          {...register("confirmPassword")}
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
        <Link to="/auth/login" replace className="font-semibold text-primary">
          去登录
        </Link>
      </p>
    </div>
  );
}
