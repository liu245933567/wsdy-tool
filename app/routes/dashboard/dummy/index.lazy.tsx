import { useMemo } from 'react';
import { AVATAR_ENUM } from '@/config';
import { trpc, trpcQueryUtils } from '@/trpc';
import { Button, Card, CardBody, Pagination, User } from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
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

// const StatusChip = ({ status }: { status?: string }) => {
//   const statusText =
//     status === undefined
//       ? '未运行'
//       : status === 'AAAING'
//         ? '登录中'
//         : status === 'GSING'
//           ? '运行中'
//           : '未知';

//   return (
//     <Chip
//       color={
//         status === 'GSING'
//           ? 'success'
//           : status === 'AAAING'
//             ? 'secondary'
//             : 'default'
//       }
//       size="sm"
//     >
//       {statusText}
//     </Chip>
//   );
// };

interface DummyRuningInfo {
  currentGid: string;
  privilege: number;
  status: string;
  info: {
    tao: number;
    polar: number;
    title: string;
    level: number;
    name: string;
    gender: number;
    map_name: string;
    x: number;
    y: number;
  };
  gsPort: number;
}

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

  const gsListQuery = trpc.data.gsList.useQuery();

  const gsMap = useMemo(() => {
    return (
      gsListQuery.data?.reduce(
        (acc, item) => {
          acc[item.port] = item;
          return acc;
        },
        {} as Record<number, { port: number; server: string }>,
      ) ?? {}
    );
  }, [gsListQuery.data]);

  const dummyRunningMap = useMemo(() => {
    return (
      dummyRunningListQuery.data?.reduce(
        (acc, item) => {
          acc[item.id] = item;
          return acc;
        },
        {} as Record<string, DummyRuningInfo>,
      ) ?? {}
    );
  }, [dummyRunningListQuery.data]);

  const onlineAllMutation = trpc.dummy.onlineAll.useMutation({
    onSuccess: () => {
      toast.success('操作结束');
      void trpcQueryUtils.dummy.dummyRunningList.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const offlineAllMutation = trpc.dummy.offlineAll.useMutation({
    onSuccess: () => {
      toast.success('操作结束');
      void trpcQueryUtils.dummy.dummyRunningList.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const columns = useMemo(() => {
    return [
      {
        accessorKey: 'dummyId',
      },
    ];
  }, []);

  const dataSource = useMemo(() => {
    return dummyConfigListQuery.data ?? [];
  }, [dummyConfigListQuery.data]);

  const table = useReactTable({
    data: dataSource,
    columns,
    initialState: {
      pagination: { pageSize: 30 },
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex gap-2">
        <Button size="sm" isDisabled>
          批量生成
        </Button>
        <Button
          size="sm"
          color="primary"
          isLoading={onlineAllMutation.isPending}
          onPress={() => onlineAllMutation.mutate()}
        >
          全部上线
        </Button>
      </div>
      <div className="flex-grow overflow-y-auto">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {dummyConfigListQuery.data?.map((item) => {
            const tar = dummyRunningMap[item.dummyId];

            const renderUser = () => {
              const at = item.account.replace('110001', '');

              if (!tar?.info?.gender) {
                return (
                  <User
                    avatarProps={{
                      size: 'sm',
                    }}
                    name={at}
                    description="您还未运行该终端"
                  />
                );
              }

              return (
                <User
                  avatarProps={{
                    size: 'sm',
                    src: AVATAR_ENUM[`${tar.info.polar}_${tar.info.gender}`],
                  }}
                  name={tar.info.name}
                  description={`Lv.${tar.info.level} @${at}`}
                />
              );
            };

            const renderInfo = () => {
              if (!tar?.info?.gender) {
                return null;
              }

              return (
                <div className="flex flex-wrap gap-2 text-tiny">
                  <div>
                    <span className="mr-2 text-default-500">线路:</span>
                    <span>{gsMap[tar.gsPort]?.server}</span>
                  </div>
                  <div>
                    <span className="mr-2 text-default-500">当前地图:</span>
                    <span>
                      {tar.info.map_name} {'('}
                      {tar.info.x}, {tar.info.y}
                      {')'}
                    </span>
                  </div>
                  <div>
                    <span className="mr-2 text-default-500">称号:</span>
                    <span>{tar.info.title ?? '无'}</span>
                  </div>
                </div>
              );
            };

            return (
              <Card key={item.dummyId}>
                <CardBody className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>{renderUser()}</div>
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
                  </div>
                  {/* <div className="flex gap-2">
                  {tar?.privilege ? (
                    <Chip size="sm" color="secondary">
                      {tar.privilege}权限
                    </Chip>
                  ) : null}
                  <Chip size="sm">
                    {item.autoLogin ? '自动登录' : '手动登录'}
                  </Chip>
                </div> */}

                  {renderInfo()}

                  {/* <div>{JSON.stringify(tar)}</div> */}
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="text-xs">
          虚拟终端数量 {dummyConfigListQuery.data?.length ?? 0}
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            color="danger"
            isLoading={offlineAllMutation.isPending}
            onPress={() => {
              offlineAllMutation.mutate();
            }}
          >
            全体下线
          </Button>
          <Pagination
            isCompact
            showControls
            showShadow
            size="sm"
            color="primary"
            page={table.getState().pagination.pageIndex + 1}
            total={table.getPageCount()}
            onChange={(page) => table.setPageIndex(page - 1)}
          />
        </div>
      </div>
    </div>
  );
}
