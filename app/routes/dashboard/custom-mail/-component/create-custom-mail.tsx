import { registerInputProps, registerTextAreaProps } from '@/components';
import { trpc, trpcQueryUtils } from '@/trpc';
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Input,
  Textarea,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateCustomMailSchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

interface CreateCustomMailProps {
  onCancel?: () => void;
  values?: CreateCustomMailSchema;
}

export const CreateCustomMail = ({
  values,
  // onCancel,
}: CreateCustomMailProps) => {
  const { mutateAsync, isPending } = trpc.data.customMail.modify.useMutation({
    onSuccess: () => {
      toast.success('操作成功');
      void trpcQueryUtils.data.customMail.list.invalidate();
    },
  });

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<CreateCustomMailSchema>({
    resolver: zodResolver(CreateCustomMailSchema),
    values,
  });

  const onSubmit = (data: CreateCustomMailSchema) => mutateAsync(data);

  return (
    <Card as="form" onSubmit={handleSubmit(onSubmit)}>
      <CardHeader>
        <div>新增/编辑自定义邮件</div>
        {/* <div>
          <Button
            type="button"
            variant="light"
            onPress={() => {
              onCancel?.();
            }}
          >
            取消
          </Button>
        </div> */}
      </CardHeader>
      <CardBody className="flex flex-col gap-4">
        <Controller
          control={control}
          name="id"
          render={(renderProps) => (
            <Input
              label="定制编号"
              isRequired
              {...registerInputProps(renderProps)}
            />
          )}
        />

        <Controller
          control={control}
          name="mailTitle"
          render={(renderProps) => (
            <Input
              label="邮件标题"
              isRequired
              {...registerInputProps(renderProps)}
            />
          )}
        />

        <Controller
          control={control}
          name="mailContent"
          render={(renderProps) => (
            <Input
              label="邮件内容"
              isRequired
              {...registerInputProps(renderProps)}
            />
          )}
        />

        <Controller
          control={control}
          name="mailMemo"
          render={(renderProps) => (
            <Input
              label="邮件备注"
              isRequired
              {...registerInputProps(renderProps)}
            />
          )}
        />

        <Controller
          control={control}
          name="memo"
          render={(renderProps) => (
            <Textarea
              label="属性备注"
              isRequired
              {...registerTextAreaProps(renderProps)}
            />
          )}
        />
      </CardBody>
      <CardFooter>
        <Button
          className="w-full"
          color="primary"
          type="submit"
          isLoading={isPending}
          isDisabled={!isValid || isPending}
        >
          确认提交
        </Button>
      </CardFooter>
    </Card>
  );
};
