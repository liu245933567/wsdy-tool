import { useEffect } from 'react';
import { trpc } from '@/trpc';
import type {
  ModalProps} from '@heroui/react';
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import type { WdAccountInfoSchema } from '@wdt/schema';
import type { SubmitHandler} from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

interface WdAccountPassChangeModalProps extends Omit<ModalProps, 'children'> {
  onSuccess?: () => void;
  payload?: WdAccountInfoSchema;
}

const Schema = z.object({
  account: z.string(),
  password: z.string().regex(/^\S+$/, '密码不能包含空格'),
});

type Schema = z.infer<typeof Schema>;

/**
 * Adb 帐号信息修改
 * @param props
 * @returns
 */
export default function WdAccountPassChangeModal(
  props: WdAccountPassChangeModalProps,
) {
  const { payload, ...rest } = props;

  const {
    reset,
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<Schema>({
    resolver: zodResolver(Schema),
  });

  useEffect(() => {
    reset({
      account: payload?.realAccount ?? '',
      password: payload?.password ?? '',
    });
  }, [payload, reset]);

  const allAccountQueryOptions = trpc.account.all.useQuery(undefined, {
    enabled: false,
  });

  const passchangeMutation = trpc.account.passchange.useMutation({
    onSuccess: () => {
      toast.success('修改成功');
      props.onClose?.();
      void allAccountQueryOptions.refetch();
    },
    onError: (e) => {
      toast.error(`修改失败: ${e.message}`);
    },
  });

  const onSubmit: SubmitHandler<Schema> = (data) =>
    passchangeMutation.mutateAsync(data);

  return (
    <Modal isOpen={Boolean(payload)} placement="top-center" {...rest}>
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex flex-col gap-1">修改密码</ModalHeader>
          <ModalBody>
            <Input
              label="新的密码"
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
              {...register('password')}
            />

            <Input
              className="hidden"
              isInvalid={!!errors.account}
              errorMessage={errors.account?.message}
              {...register('account')}
            />
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit" isLoading={isSubmitting}>
              确认修改
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
