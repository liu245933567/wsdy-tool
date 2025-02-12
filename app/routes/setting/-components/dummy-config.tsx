import type { SubmitHandler } from 'react-hook-form';
import {
  registerInputNumberProps,
  registerInputProps,
  registerSelectSingleNumebrProps,
  registerSwitchProps,
  registerTextAreaProps,
} from '@/components';
import { trpc } from '@/trpc';
import {
  Button,
  Input,
  Select,
  SelectItem,
  Switch,
  Textarea,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { DummyConfigSchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

export const DummyConfig = () => {
  const dummyConfigQuery = trpc.dummy.config.useQuery();
  const updateConfigMutation = trpc.dummy.updateConfig.useMutation({
    onSuccess: () => {
      toast.success('更新成功');
    },
    onError: () => {
      toast.error('更新失败');
    },
  });

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<DummyConfigSchema>({
    values: dummyConfigQuery.data,
    resolver: zodResolver(DummyConfigSchema),
  });

  const onSubmit: SubmitHandler<DummyConfigSchema> = async (data) => {
    await updateConfigMutation.mutateAsync(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Controller
          name="defaultAccountPrefix"
          control={control}
          render={(rendProps) => {
            return (
              <Input label="注册账号前缀" {...registerInputProps(rendProps)} />
            );
          }}
        />
        <Controller
          name="defaultPassword"
          control={control}
          render={(rendProps) => {
            return (
              <Input label="默认密码" {...registerInputProps(rendProps)} />
            );
          }}
        />
        <Controller
          name="accountMax"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                label="集群内终端最大数量"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="mailName"
          control={control}
          render={(rendProps) => {
            return (
              <Input label="新手邮件标题" {...registerInputProps(rendProps)} />
            );
          }}
        />

        <Controller
          name="mailEquip"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                label="新手装备邮件标题"
                {...registerInputProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="mailPet"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                label="新手宠物邮件标题"
                {...registerInputProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="warPet"
          control={control}
          render={(rendProps) => {
            return (
              <Input label="参战宠物名称" {...registerInputProps(rendProps)} />
            );
          }}
        />
        <Controller
          name="ridePet"
          control={control}
          render={(rendProps) => {
            return (
              <Input label="坐骑名称" {...registerInputProps(rendProps)} />
            );
          }}
        />
        <Controller
          name="equipFly"
          control={control}
          render={(rendProps) => {
            return (
              <Input label="飞行法宝名称" {...registerInputProps(rendProps)} />
            );
          }}
        />
        <Controller
          name="vipType"
          control={control}
          render={(rendProps) => {
            return (
              <Select
                label="购买会员类型"
                {...registerSelectSingleNumebrProps(rendProps)}
              >
                <SelectItem key="3" value="3">
                  年卡
                </SelectItem>
                <SelectItem key="2" value="2">
                  季卡
                </SelectItem>
                <SelectItem key="1" value="1">
                  月卡
                </SelectItem>
              </Select>
            );
          }}
        />
      </div>
      <div className="flex gap-4">
        <Controller
          name="debugOn"
          control={control}
          render={(rendProps) => {
            return (
              <Switch {...registerSwitchProps(rendProps)}>
                是否开启调试模式
              </Switch>
            );
          }}
        />
        <Controller
          name="worldChatOn"
          control={control}
          render={(rendProps) => {
            return (
              <Switch isDisabled {...registerSwitchProps(rendProps)}>
                是否开启世界喊话
              </Switch>
            );
          }}
        />
      </div>
      <div>
        <Controller
          name="worldTeam"
          control={control}
          render={(rendProps) => {
            return (
              <Textarea
                label="组队喊话关键词"
                placeholder={`多个关键词用","分隔`}
                {...registerTextAreaProps(rendProps)}
              />
            );
          }}
        />
      </div>

      <Button isLoading={isSubmitting} color="primary" type="submit">
        提交
      </Button>
    </form>
  );
};
