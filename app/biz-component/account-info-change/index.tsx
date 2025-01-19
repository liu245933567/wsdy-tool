import type { ModalProps } from '@heroui/react';
import type { WdAccountInfoSchema } from '@wdt/schema';
import type { SubmitHandler } from 'react-hook-form';
import { useEffect } from 'react';
import { trpc } from '@/trpc';
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { WdAccountEditableInfoSchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

interface WdAccountChargeOnlineModalProps extends Omit<ModalProps, 'children'> {
  onSuccess?: () => void;
  payload?: WdAccountInfoSchema;
}

/**
 * Adb 帐号信息修改
 * @param props
 * @returns
 */
export default function WdAdbAccountInfoEditModal(
  props: WdAccountChargeOnlineModalProps,
) {
  const { payload, ...rest } = props;

  const {
    reset,
    register,
    control,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<WdAccountEditableInfoSchema>({
    resolver: zodResolver(WdAccountEditableInfoSchema),
  });

  useEffect(() => {
    reset({
      account: payload?.account ?? '',
      giftGoldCoin: payload?.giftGoldCoin ?? 0,
      goldCoin: payload?.goldCoin ?? 0,
      privilege: payload?.privilege ?? 0,
    });
  }, [payload, reset]);

  const allAccountQueryOptions = trpc.account.all.useQuery(undefined, {
    enabled: false,
  });

  const adbeditMutation = trpc.account.adbedit.useMutation({
    onSuccess: () => {
      toast.success('修改成功');
      props.onClose?.();
      void allAccountQueryOptions.refetch();
    },
    onError: (e) => {
      toast.error(`修改失败: ${e.message}`);
    },
  });

  const onSubmit: SubmitHandler<WdAccountEditableInfoSchema> = (data) =>
    adbeditMutation.mutateAsync(data);

  return (
    <Modal isOpen={Boolean(payload)} placement="top-center" {...rest}>
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex flex-col gap-1">
            账号信息修改
          </ModalHeader>
          <ModalBody>
            <Controller
              control={control}
              name="privilege"
              render={({ field }) => (
                <Select
                  label="账号权限"
                  aria-labelledby="账号权限"
                  selectedKeys={[`${field.value}`]}
                  onSelectionChange={(value) => {
                    const vals = [...value];
                    field.onChange(Number(vals[0]));
                  }}
                >
                  <SelectItem key="0">普通权限</SelectItem>
                  <SelectItem key="300">300 权限</SelectItem>
                  <SelectItem key="1000">1000 权限</SelectItem>
                </Select>
              )}
            />

            <Input
              label="充值所得金元宝"
              type="number"
              isInvalid={!!errors.giftGoldCoin}
              errorMessage={errors.giftGoldCoin?.message}
              {...register('goldCoin', {
                valueAsNumber: true,
              })}
            />

            <Input
              label="赠品所得金元宝"
              type="number"
              isInvalid={!!errors.giftGoldCoin}
              errorMessage={errors.giftGoldCoin?.message}
              {...register('giftGoldCoin', {
                valueAsNumber: true,
              })}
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
