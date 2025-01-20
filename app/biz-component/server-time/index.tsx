'use client';

import type { DateValue } from '@internationalized/date';
import { useEffect, useState } from 'react';
import { trpc } from '@/trpc';
import { Button, Card, CardBody, CardHeader, DatePicker } from '@heroui/react';
import { parseAbsoluteToLocal } from '@internationalized/date';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';

export function Servertime() {
  const [value, setValue] = useState<DateValue>();

  const serverTimeQuery = trpc.data.serverTime.read.useQuery({
    name: 'start_server_time',
  });

  useEffect(() => {
    if (serverTimeQuery.data?.value) {
      setValue(
        parseAbsoluteToLocal(
          dayjs(serverTimeQuery.data.value, 'YYYYMMDDHHmmss').toISOString(),
        ),
      );
    }
  }, [serverTimeQuery.data]);

  const { mutate, isPending } = trpc.data.serverTime.write.useMutation({
    onSuccess: () => {
      void serverTimeQuery.refetch();
      toast.success('修改成功, 重启服务后生效');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Card>
      <CardHeader>开服时间</CardHeader>
      <CardBody className="flex flex-col gap-4">
        <DatePicker
          size="lg"
          label="设置开服时间"
          hideTimeZone
          granularity="second"
          hourCycle={24}
          value={value}
          onChange={(val) => setValue(val ?? undefined)}
        />

        <Button
          color="primary"
          isLoading={isPending}
          onPress={() => {
            if (!value) {
              return;
            }
            mutate({
              name: 'start_server_time',
              value: dayjs(value?.toDate('UTC')).format('YYYYMMDDHHmmss'),
            });
          }}
        >
          确认修改
        </Button>
      </CardBody>
    </Card>
  );
}
