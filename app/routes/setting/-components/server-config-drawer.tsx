import type { ButtonProps } from '@heroui/react';
import type { SubmitHandler } from 'react-hook-form';
import {
  CtrlInputHidden,
  CtrlInputPassword,
  registerInputNumberProps,
  registerInputProps,
} from '@/components/form';
import { trpc, trpcQueryUtils } from '@/trpc';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  Input,
  useDisclosure,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { WdServerConfigNextSchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

interface ServerConfigDrawerProps {
  values?: WdServerConfigNextSchema;
  onSuccess?: () => void;
  buttonProps?: ButtonProps;
}

export function ServerConfigDrawer({
  values,
  buttonProps,
  onSuccess,
}: ServerConfigDrawerProps) {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WdServerConfigNextSchema>({
    defaultValues: {
      serverName: '山有扶苏的服务',
      serverHost: '127.0.0.1',
      dbPort: 3306,
      dbUsername: 'root',
      dbPassword: '',
      dbSdk: 'xytdyz',
      dbAdb: 'release_adb',
    },
    values,
    resolver: zodResolver(WdServerConfigNextSchema),
  });

  const fn = values
    ? trpc.config.updateServerConfig
    : trpc.config.createServerConfig;

  const { mutateAsync: createServerConfig } = fn.useMutation({
    onError: (error) => {
      toast.error(error.message || '添加服务器失败');
    },
    onSuccess: () => {
      onClose();
      void trpcQueryUtils.config.serverConfig.invalidate();
      reset();
      onSuccess?.();
    },
  });

  const onSubmit: SubmitHandler<WdServerConfigNextSchema> = async (data) => {
    await createServerConfig(data);
  };

  return (
    <>
      <Button onPress={onOpen} {...buttonProps} />
      <Drawer
        as="form"
        isOpen={isOpen}
        onSubmit={handleSubmit(onSubmit)}
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                {values ? '编辑服务器' : '添加新服务器'}
              </DrawerHeader>
              <DrawerBody>
                <div className="grid grid-cols-2 gap-4">
                  <CtrlInputHidden name="serverId" control={control} />
                  <Controller
                    name="serverName"
                    control={control}
                    render={(rendProps) => {
                      return (
                        <Input
                          size="sm"
                          label="服务器名称"
                          placeholder="请输入4~8个字符"
                          {...registerInputProps(rendProps)}
                        />
                      );
                    }}
                  />
                  <Controller
                    name="serverHost"
                    control={control}
                    render={(rendProps) => {
                      return (
                        <Input
                          label="服务器地址"
                          isInvalid={!!errors?.serverHost}
                          {...registerInputProps(rendProps)}
                        />
                      );
                    }}
                  />
                  <Controller
                    name="dbPort"
                    control={control}
                    render={(rendProps) => {
                      return (
                        <Input
                          label="数据库端口"
                          placeholder="1 ~ 65535"
                          isInvalid={!!errors?.dbPort}
                          {...registerInputNumberProps(rendProps)}
                        />
                      );
                    }}
                  />
                  <Controller
                    name="dbUsername"
                    control={control}
                    render={(rendProps) => {
                      return (
                        <Input
                          label="数据库用户名"
                          isInvalid={!!errors?.dbUsername}
                          {...registerInputProps(rendProps)}
                        />
                      );
                    }}
                  />
                  <CtrlInputPassword
                    name="dbPassword"
                    label="数据库密码"
                    control={control}
                  />
                  <Controller
                    name="dbSdk"
                    control={control}
                    render={(rendProps) => {
                      return (
                        <Input
                          label="数据 SDK 库"
                          isInvalid={!!errors?.dbSdk}
                          {...registerInputProps(rendProps)}
                        />
                      );
                    }}
                  />
                  <Controller
                    name="dbAdb"
                    control={control}
                    render={(rendProps) => {
                      return (
                        <Input
                          label="数据 ADB 库"
                          placeholder="release_adb"
                          isInvalid={!!errors?.dbAdb}
                          {...registerInputProps(rendProps)}
                        />
                      );
                    }}
                  />
                </div>
              </DrawerBody>
              <DrawerFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  关闭
                </Button>
                <Button color="primary" type="submit" isLoading={isSubmitting}>
                  确定
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
