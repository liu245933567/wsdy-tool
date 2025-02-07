import { useMemo } from 'react';
import { trpc } from '@/trpc';
import { Button, Card, CardBody, CardHeader, Chip } from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';

const OnlineButton = ({
  dummyId,
  account,
}: {
  dummyId: string;
  account: string;
}) => {
  const onlineMutation = trpc.dummy.online.useMutation();

  return (
    <Button
      size="sm"
      isLoading={onlineMutation.isPending}
      onPress={() => {
        onlineMutation.mutate({ dummyId, account });
      }}
    >
      上线
    </Button>
  );
};

export const Route = createLazyFileRoute('/dashboard/dummy/')({
  component: RouteComponent,
});

function RouteComponent() {
  const dummyConfigListQuery = trpc.dummy.dummyConfigList.useQuery();

  const dummyRunningListQuery = trpc.dummy.dummyRunningList.useQuery(
    undefined,
    {
      refetchInterval: 3000,
    },
  );

  const dummyRunningMap = useMemo(() => {
    return (
      dummyRunningListQuery.data?.reduce(
        (acc, item) => {
          acc[item.id] = item;
          return acc;
        },
        {} as Record<
          string,
          {
            currentGid: string;
            privilege: number;
            status: string;
          }
        >,
      ) ?? {}
    );
  }, [dummyRunningListQuery.data]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button>全部上线</Button>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {dummyConfigListQuery.data?.map((item) => {
          return (
            <Card key={item.dummyId}>
              <CardHeader className="flex items-center gap-2">
                <Chip color="primary" size="sm">
                  {dummyRunningMap[item.dummyId]?.status || '未运行'}
                </Chip>
                <div>{item.account.replace('110001', '')}</div>
              </CardHeader>
              <CardBody>
                <div className="flex gap-2">
                  <OnlineButton dummyId={item.dummyId} account={item.account} />
                  <Button size="sm">删除</Button>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
