import { useMemo } from 'react';
import { trpc, trpcQueryUtils } from '@/trpc';
import { Button, Card, CardBody, CardHeader, Chip } from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import { toast } from 'react-toastify';

const DeleteButton = ({ dummyId }: { dummyId: string }) => {
  const deleteMutation = trpc.dummy.deleteDummy.useMutation({
    onSuccess: () => {
      toast.success('删除成功');
      void trpcQueryUtils.dummy.dummyConfigList.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Button
      size="sm"
      isLoading={deleteMutation.isPending}
      color="danger"
      onPress={() => {
        deleteMutation.mutate({ dummyId });
      }}
    >
      删除
    </Button>
  );
};

const DestroyButton = ({ dummyId }: { dummyId: string }) => {
  const destroyMutation = trpc.dummy.destroyDummyClient.useMutation({
    onSuccess: () => {
      toast.success('终止成功');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Button
      size="sm"
      color="danger"
      isLoading={destroyMutation.isPending}
      onPress={() => destroyMutation.mutate({ dummyId })}
    >
      终止
    </Button>
  );
};

const OnlineButton = ({
  dummyId,
  account,
}: {
  dummyId: string;
  account: string;
}) => {
  const onlineMutation = trpc.dummy.online.useMutation({
    onError: (error) => {
      toast.error(error.message);
    },
  });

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

const StatusChip = ({ status }: { status?: string }) => {
  const statusText =
    status === undefined
      ? '未运行'
      : status === 'AAAING'
        ? '登录中'
        : status === 'GSING'
          ? '运行中'
          : '未知';

  return (
    <Chip
      color={
        status === 'GSING'
          ? 'success'
          : status === 'AAAING'
            ? 'secondary'
            : 'default'
      }
      size="sm"
    >
      {statusText}
    </Chip>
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
        <Button isDisabled>全部上线</Button>
      </div>
      <div className="grid grid-cols-4 gap-4">
        {dummyConfigListQuery.data?.map((item) => {
          const tar = dummyRunningMap[item.dummyId];

          return (
            <Card key={item.dummyId}>
              <CardHeader className="flex items-center gap-2">
                <StatusChip status={tar?.status} />
                <div>{item.account.replace('110001', '')}</div>
              </CardHeader>

              <CardBody className="flex flex-col gap-2">
                <div className="flex gap-2">
                  {tar?.privilege && (
                    <Chip size="sm" color="secondary">
                      {tar.privilege}权限
                    </Chip>
                  )}
                  <Chip size="sm">
                    {item.autoLogin ? '自动登录' : '手动登录'}
                  </Chip>
                  tar?.currentGid = {tar?.currentGid}
                </div>
                <div className="flex gap-2">
                  {tar?.status !== 'GSING' && (
                    <OnlineButton
                      dummyId={item.dummyId}
                      account={item.account}
                    />
                  )}
                  {tar?.status && <DestroyButton dummyId={item.dummyId} />}
                  <DeleteButton dummyId={item.dummyId} />
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
