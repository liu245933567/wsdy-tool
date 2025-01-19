import { useEffect } from 'react';
import { CLAZZ, GENDER } from '@/config';
import { trpc } from '@/trpc';
import type {
  ModalProps} from '@heroui/react';
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalHeader,
  Select,
  SelectItem,
  Tab,
  Tabs,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { WdAccountDafeiRegReqSchema, WdAccountRegReqSchema } from '@wdt/schema';
import type { SubmitHandler} from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

const NormalReg = (props: {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}) => {
  const {
    reset,
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<WdAccountRegReqSchema>({
    resolver: zodResolver(WdAccountRegReqSchema),
  });

  useEffect(() => {
    reset();
  }, [props.isOpen, reset]);

  const allAccount = trpc.account.all.useQuery(undefined, {
    enabled: false,
  });

  const accountReg = trpc.account.reg.useMutation({
    onSuccess: () => {
      toast.success('注册账号成功, 使用该账号登陆游戏后可在该界面查看');
      void allAccount.refetch();
      props.onClose?.();
      props.onSuccess?.();
    },
    onError: (e) => {
      toast.error(`注册账号失败: ${e.message}`);
    },
  });

  const onSubmit: SubmitHandler<WdAccountRegReqSchema> = (data) =>
    accountReg.mutateAsync(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex min-h-96 flex-col gap-4">
        <Input
          label="账号"
          size="sm"
          isInvalid={!!errors.account}
          errorMessage={errors.account?.message}
          {...register('account')}
        />
        <Input
          label="密码"
          size="sm"
          isInvalid={!!errors.password}
          errorMessage={errors.password?.message}
          {...register('password')}
        />
      </div>

      <Button color="primary" type="submit" isLoading={isSubmitting}>
        确认注册
      </Button>
    </form>
  );
};

const DafeiReg = (props: {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}) => {
  const {
    control,
    reset,
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<WdAccountDafeiRegReqSchema>({
    resolver: zodResolver(WdAccountDafeiRegReqSchema),
  });

  useEffect(() => {
    reset();
  }, [props.isOpen, reset]);

  const allAccount = trpc.account.all.useQuery(undefined, {
    enabled: false,
  });

  const dafeiReg = trpc.account.dafeireg.useMutation({
    onSuccess: () => {
      toast.success('注册账号成功请登录游戏查看');
      void allAccount.refetch();
      props.onClose?.();
      props.onSuccess?.();
    },
    onError: (e) => {
      toast.error(`注册账号失败: ${e.message}`);
    },
  });

  const onSubmit: SubmitHandler<WdAccountDafeiRegReqSchema> = (data) =>
    dafeiReg.mutateAsync(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex min-h-96 flex-col gap-4">
        <Input
          label="账号"
          size="sm"
          isInvalid={!!errors.account}
          errorMessage={errors.account?.message}
          {...register('account')}
        />
        <Input
          label="密码"
          size="sm"
          isInvalid={!!errors.password}
          errorMessage={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="角色名"
          size="sm"
          isInvalid={!!errors.roleName}
          errorMessage={errors.roleName?.message}
          {...register('roleName')}
        />
        <Controller
          control={control}
          name="clazz"
          render={({ field: { value, onChange } }) => {
            return (
              <Select
                label="门派"
                size="sm"
                isInvalid={!!errors.clazz}
                errorMessage={errors.clazz?.message}
                selectedKeys={[`${value}`]}
                onSelectionChange={(val) => {
                  const v = [...val];
                  onChange(Number(v[0]));
                }}
              >
                {Object.entries(CLAZZ).map(([k, v]) => (
                  <SelectItem key={k}>{v}</SelectItem>
                ))}
              </Select>
            );
          }}
        />

        <Controller
          control={control}
          name="gender"
          render={({ field: { value, onChange } }) => {
            return (
              <Select
                label="性别"
                size="sm"
                isInvalid={!!errors.gender}
                errorMessage={errors.gender?.message}
                selectedKeys={[`${value}`]}
                onSelectionChange={(val) => {
                  const v = [...val];
                  onChange(Number(v[0]));
                }}
              >
                {Object.entries(GENDER).map(([k, v]) => (
                  <SelectItem key={k}>{v}</SelectItem>
                ))}
              </Select>
            );
          }}
        />

        <Controller
          control={control}
          name="ability"
          render={({ field: { value, onChange } }) => {
            const val = value === undefined ? value : Math.ceil(value / 360);

            return (
              <Input
                label="道行"
                size="sm"
                type="number"
                isInvalid={!!errors.ability}
                errorMessage={errors.ability?.message}
                endContent="年"
                value={val?.toString()}
                onValueChange={(val) => {
                  const v = !val ? 0 : Number(val) * 360;
                  onChange(v);
                }}
              />
            );
          }}
        />
      </div>

      <Button color="primary" type="submit" isLoading={isSubmitting}>
        确认注册
      </Button>
    </form>
  );
};

interface WdAccountRegModalProps extends Omit<ModalProps, 'children'> {
  onSuccess?: () => void;
}

export default function WdAccountRegModal(props: WdAccountRegModalProps) {
  const { ...rest } = props;

  return (
    <Modal placement="bottom-center" {...rest}>
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">注册新账号</ModalHeader>
        <ModalBody>
          <Tabs fullWidth size="md" aria-label="Tabs form">
            <Tab key="nr" title="普通注册">
              <NormalReg {...props} />
            </Tab>
            <Tab key="sign-up" title="注册大飞">
              <DafeiReg {...props} />
            </Tab>
          </Tabs>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
