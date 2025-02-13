import { useMemo } from 'react';
import { BatchGenerationModal } from '@/biz-component/dummy-batch-generat';
import { AVATAR_ENUM } from '@/config';
import { trpc, trpcQueryUtils } from '@/trpc';
import { cn } from '@/utils';
import {
  Button,
  Card,
  CardBody,
  Pagination,
  Tooltip,
  User,
} from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { toast } from 'react-toastify';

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

interface DummyItemProps {
  info: {
    dummyId: string;
    account: string;
    serverId: string;
    autoLogin: boolean | null;
    defaultGid: string | null;
    defaultRoleName: string | null;
  };
  runingInfo?: DummyRuningInfo;
  gsMap: Record<number, { port: number; server: string }>;
}

const DummyItem = ({ info, runingInfo, gsMap }: DummyItemProps) => {
  const deleteMutation = trpc.dummy.deleteDummy.useMutation({
    onSuccess: () => {
      toast.success('删除成功');
      void trpcQueryUtils.dummy.dummyConfigList.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const destroyMutation = trpc.dummy.destroyDummyClient.useMutation({
    onSuccess: () => {
      toast.success('终止成功');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const onlineMutation = trpc.dummy.online.useMutation({
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const renderUser = () => {
    const at = info.account.replace('110001', '');

    if (!runingInfo?.info?.gender) {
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
          src: AVATAR_ENUM[
            `${runingInfo.info.polar}_${runingInfo.info.gender}`
          ],
          classNames: {
            img: 'opacity-100',
          },
        }}
        name={runingInfo.info.name}
        description={`Lv.${runingInfo.info.level} @${at}`}
      />
    );
  };

  const renderInfo = () => {
    if (!runingInfo?.info?.gender) {
      return null;
    }

    return (
      <div className="flex flex-wrap gap-2 text-tiny">
        <div>
          <span className="mr-2 text-default-500">线路:</span>
          <span>{gsMap[runingInfo.gsPort]?.server}</span>
        </div>
        <div>
          <span className="mr-2 text-default-500">当前地图:</span>
          <span>
            {runingInfo.info.map_name} {'('}
            {runingInfo.info.x}, {runingInfo.info.y}
            {')'}
          </span>
        </div>
        <div>
          <span className="mr-2 text-default-500">称号:</span>
          <span>{runingInfo.info.title ?? '无'}</span>
        </div>
      </div>
    );
  };

  return (
    <Card key={info.dummyId}>
      <CardBody className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div>{renderUser()}</div>
          <div className="flex items-center gap-2">
            {/* {runingInfo?.privilege ? (
              <Chip size="sm" color="secondary">
                {runingInfo.privilege}权限
              </Chip>
            ) : null} */}
            <Button
              size="sm"
              className={cn(
                runingInfo?.status !== 'GSING' ? 'block' : 'hidden',
              )}
              isLoading={onlineMutation.isPending}
              onPress={() => {
                onlineMutation.mutate(info);
              }}
            >
              上线
            </Button>
            <Button
              size="sm"
              color="danger"
              isLoading={destroyMutation.isPending}
              className={cn(runingInfo?.status ? 'block' : 'hidden')}
              onPress={() => destroyMutation.mutate(info)}
            >
              终止
            </Button>
            <Button
              size="sm"
              isLoading={deleteMutation.isPending}
              color="danger"
              onPress={() => {
                deleteMutation.mutate(info);
              }}
            >
              删除
            </Button>
          </div>
        </div>
        {/* <div className="flex gap-2"> 
        <Chip size="sm">
          {item.autoLogin ? '自动登录' : '手动登录'}
        </Chip>
      </div> */}

        {renderInfo()}

        {/* <div>{JSON.stringify(tar)}</div> */}
      </CardBody>
    </Card>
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

  const matchImportMutation = trpc.dummy.reRegister.useMutation({
    onSuccess: () => {
      toast.success('操作结束');
      void trpcQueryUtils.dummy.dummyConfigList.invalidate();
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

  const list = table.getRowModel().rows.map((item) => item.original);

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex gap-2">
        <BatchGenerationModal
          onSuccess={() => {
            void dummyConfigListQuery.refetch();
          }}
        />
        <Tooltip content="会自动匹配虚拟终端格式的账号导入进虚拟终端列表">
          <Button
            size="sm"
            isLoading={matchImportMutation.isPending}
            onPress={() => matchImportMutation.mutate()}
          >
            匹配导入
          </Button>
        </Tooltip>
        <Button
          size="sm"
          color="primary"
          isLoading={onlineAllMutation.isPending}
          onPress={() => onlineAllMutation.mutate()}
        >
          全部上线
        </Button>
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
      </div>
      <div className="flex-grow overflow-y-auto">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((item) => {
            const tar = dummyRunningMap[item.dummyId];

            return <DummyItem info={item} runingInfo={tar} gsMap={gsMap} />;
          })}
        </div>
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="text-xs">
          虚拟终端数量 {dummyConfigListQuery.data?.length ?? 0}, 当前页码展示
          {table.getState().pagination.pageSize}个
        </div>
        <div className="flex gap-2">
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
