import { SendMailDoc } from '@/components/send-mail';
import { trpc } from '@/trpc';
import { Button, DatePicker, Input, Skeleton, Textarea } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAbsoluteToLocal } from '@internationalized/date';
import { createLazyFileRoute } from '@tanstack/react-router';
import { MailConfigEditSchema } from '@wdt/schema';
import dayjs from 'dayjs';
import type { SubmitHandler} from 'react-hook-form';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useIsClient } from 'usehooks-ts';

export const Route = createLazyFileRoute('/dashboard/gift-mail')({
  component: RouteComponent,
});

export default function RouteComponent() {
  const giftMailConfigQuery = trpc.other.giftmail.config.useQuery();

  const setMailConfigMutation = trpc.other.giftmail.setconfig.useMutation({
    onSuccess: () => {
      toast.success('设置成功');
      void giftMailConfigQuery.refetch();
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MailConfigEditSchema>({
    values: giftMailConfigQuery.data?.data,
    resolver: zodResolver(MailConfigEditSchema),
  });

  const onSubmit: SubmitHandler<MailConfigEditSchema> = async (data) => {
    await setMailConfigMutation.mutateAsync(data);
  };

  const isClient = useIsClient();

  const renderForm = () => {
    if (!isClient) {
      return <Skeleton className="h-96 rounded-lg" />;
    }
    return (
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mx-auto flex flex-col gap-4"
      >
        <Input
          label="标题"
          isInvalid={!!errors?.title}
          errorMessage={errors?.title?.message}
          {...register(`title`)}
        />
        <Input
          label="副标题"
          isInvalid={!!errors?.message}
          errorMessage={errors?.message?.message}
          {...register(`message`)}
        />

        <Textarea
          label="附件内容"
          isInvalid={!!errors?.attachment}
          errorMessage={errors?.attachment?.message}
          {...register(`attachment`)}
        />

        <Controller
          name="startTime"
          control={control}
          render={({ field }) => {
            const val = field.value
              ? parseAbsoluteToLocal(
                  dayjs(field.value, 'YYYYMMDDHHmmss').toISOString(),
                )
              : undefined;

            return (
              <DatePicker
                label="开始时间"
                hideTimeZone
                granularity="second"
                hourCycle={24}
                value={val}
                onChange={(dataValue) => {
                  if (!dataValue) {
                    field.onChange(null);
                    return;
                  }

                  field.onChange(
                    dayjs(dataValue?.toDate()).format('YYYYMMDDHHmmss'),
                  );
                }}
              />
            );
          }}
        />

        <Controller
          name="endTime"
          control={control}
          render={({ field }) => {
            const val = field.value
              ? parseAbsoluteToLocal(
                  dayjs(field.value, 'YYYYMMDDHHmmss').toISOString(),
                )
              : undefined;

            return (
              <DatePicker
                label="结束时间"
                hideTimeZone
                granularity="second"
                hourCycle={24}
                value={val}
                onChange={(dataValue) => {
                  if (!dataValue) {
                    field.onChange(null);
                    return;
                  }

                  field.onChange(
                    dayjs(dataValue?.toDate()).format('YYYYMMDDHHmmss'),
                  );
                }}
              />
            );
          }}
        />

        <Button
          className="w-full"
          color="primary"
          type="submit"
          isLoading={isSubmitting}
        >
          保存设置
        </Button>
      </form>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div>{renderForm()}</div>
      <div className="xl:col-span-2">
        <SendMailDoc className="h-[calc(100vh-100px)]" />
      </div>
    </div>
  );
}
