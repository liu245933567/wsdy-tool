import type { ModalProps } from '@heroui/react';
import type { RoleInfoSimpleSchema } from '@wdt/schema';
import type { SubmitHandler } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { AVATAR_ENUM } from '@/config';
import { trpc } from '@/trpc';
import {
  Avatar,
  Button,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { WdAccountChargeReqSchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

interface WdAccountChargeOnlineModalProps extends Omit<ModalProps, 'children'> {
  onSuccess?: () => void;
  payload?: {
    account: string;
    roles: RoleInfoSimpleSchema[];
  };
}

/**
 * 帐号在线充值
 * @param props
 * @returns
 */
export default function WdAccountChargeOnlineModal(
  props: WdAccountChargeOnlineModalProps,
) {
  const { payload, ...rest } = props;

  const [currentRoles, setCurrentRoles] = useState<RoleInfoSimpleSchema[]>([]);

  const allAccountQueryOptions = trpc.account.all.useQuery(undefined, {
    enabled: false,
  });

  const chargeOnlineMutation = trpc.account.charge.useMutation({
    onSuccess: () => {
      toast.success('充值成功');
      props.onClose?.();
      void allAccountQueryOptions.refetch();
    },
    onError: (error) => {
      toast.error(`充值失败: ${error.message}`);
    },
  });

  const {
    reset,
    register,
    control,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<WdAccountChargeReqSchema>({
    resolver: zodResolver(WdAccountChargeReqSchema),
  });

  useEffect(() => {
    setCurrentRoles(payload?.roles ?? []);

    reset({
      account: payload?.account ?? '',
      chargeAmount: 6,
      gid: payload?.roles[0]?.gid ?? '',
      newIp: undefined,
    });
  }, [payload, reset]);

  const onSubmit: SubmitHandler<WdAccountChargeReqSchema> = async (data) =>
    chargeOnlineMutation.mutateAsync(data);

  return (
    <Modal isOpen={Boolean(payload)} placement="top-center" {...rest}>
      <ModalContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalHeader className="flex flex-col gap-1">在线充值</ModalHeader>
          <ModalBody>
            <Controller
              name="gid"
              control={control}
              render={({ field: { onChange, value } }) => (
                <Select
                  items={currentRoles}
                  label="充值角色"
                  // className="max-w-xs"
                  // variant="bordered"
                  selectedKeys={value ? [value] : []}
                  onChange={(v) => {
                    onChange(v.target.value);
                  }}
                  classNames={{
                    label: 'group-data-[filled=true]:-translate-y-6',
                    trigger: 'min-h-24',
                    listboxWrapper: 'max-h-[400px]',
                  }}
                  listboxProps={{
                    itemClasses: {
                      base: [
                        'rounded-md',
                        'text-default-500',
                        'transition-opacity',
                        'data-[hover=true]:text-foreground',
                        'data-[hover=true]:bg-default-100',
                        'dark:data-[hover=true]:bg-default-50',
                        'data-[selectable=true]:focus:bg-default-50',
                        'data-[pressed=true]:opacity-70',
                        'data-[focus-visible=true]:ring-default-500',
                      ],
                    },
                  }}
                  popoverProps={{
                    classNames: {
                      base: 'before:bg-default-200',
                      content: 'p-0 border-small border-divider bg-background',
                    },
                  }}
                  renderValue={(items) => {
                    return items.map((item) => {
                      if (!item.data) {
                        return null;
                      }

                      const { roleName, account, clazz, gender } = item.data;

                      return (
                        <div key={item.key} className="flex items-center gap-2">
                          <Avatar
                            alt={item.data.roleName}
                            className="flex-shrink-0"
                            size="sm"
                            src={AVATAR_ENUM[`${clazz}_${gender}`]}
                          />
                          <div className="flex flex-col">
                            <span>{roleName}</span>
                            <span className="text-tiny text-default-500">
                              {account}
                            </span>
                          </div>
                        </div>
                      );
                    });
                  }}
                >
                  {(role) => (
                    <SelectItem key={role.gid} textValue={role.roleName}>
                      <div className="flex items-center gap-2">
                        <Avatar
                          alt={role.roleName}
                          className="flex-shrink-0"
                          size="sm"
                          src={AVATAR_ENUM[`${role.clazz}_${role.gender}`]}
                        />
                        <div className="flex flex-col">
                          <span className="text-small">{role.roleName}</span>
                          <span className="text-tiny text-default-400">
                            {role.account}
                          </span>
                        </div>
                      </div>
                    </SelectItem>
                  )}
                </Select>
              )}
            />

            <Controller
              name="chargeAmount"
              control={control}
              render={({ field: { onChange, value } }) => (
                <RadioGroup
                  label="充值金额"
                  orientation="horizontal"
                  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                  value={value === undefined ? undefined : value.toString()}
                  onValueChange={(val) =>
                    onChange(val ? parseInt(val) : undefined)
                  }
                >
                  <Radio value="6">6元</Radio>
                  <Radio value="30">30元</Radio>
                  <Radio value="98">98元</Radio>
                  <Radio value="198">198元</Radio>
                  <Radio value="328">328元</Radio>
                  <Radio value="648">648元</Radio>
                </RadioGroup>
              )}
            />

            <Controller
              name="newIp"
              control={control}
              render={({ field }) => {
                return (
                  <Input
                    label="ccs 服务访问白名单添加 IP (选填)"
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val);
                    }}
                    isInvalid={!!errors.newIp}
                    errorMessage={errors.newIp?.message}
                  />
                );
              }}
            />

            <Input
              label="账号"
              className="hidden"
              isInvalid={!!errors.account}
              errorMessage={errors.account?.message}
              {...register('account')}
            />

            <div className="text-small text-default-300">
              <span className="font-semibold">注意:</span>{' '}
              在使用在线充值之前，请您确认充值校验接口地址配置正确，并且可以正常访问，否则会导致充值失败；
              <Link
                target="_blank"
                className="text-sm"
                href="/doc"
                showAnchorIcon
              >
                点击查看配置说明
              </Link>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button color="primary" type="submit" isLoading={isSubmitting}>
              确认充值
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
