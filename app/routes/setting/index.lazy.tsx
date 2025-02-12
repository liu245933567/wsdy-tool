import type { WdServerConfigNextSchema } from '@wdt/schema';
import { ErrorPlaceholder } from '@/components';
import { trpc, trpcQueryUtils } from '@/trpc';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Chip,
  Tab,
  Tabs,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import { toast } from 'react-toastify';

import { DummyConfig } from './-components/dummy-config';
import { ServerConfigDrawer } from './-components/server-config-drawer';

const ServerItem = ({
  server,
  inUseing,
}: {
  server: WdServerConfigNextSchema;
  inUseing: boolean;
}) => {
  const renderCell = (label: React.ReactNode, value: React.ReactNode) => {
    return (
      <div className="flex justify-between text-sm leading-6">
        <div className="text-default-500">{label}</div>
        <div>{value}</div>
      </div>
    );
  };

  const deleteMutation = trpc.config.deleteServerConfig.useMutation({
    onSuccess: () => {
      void trpcQueryUtils.config.serverConfig.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || '删除失败');
    },
  });

  const setCurrentServerIdMutation = trpc.config.setCurrentServerId.useMutation(
    {
      onSuccess: () => {
        void trpcQueryUtils.invalidate();
      },
    },
  );

  return (
    <Card>
      <CardHeader className="text-md flex items-center justify-between">
        <div className="flex items-center">
          <Icon icon="mdi:server" className="mr-2" />
          {server.serverName}
        </div>
        <div>
          {inUseing ? (
            <Chip
              startContent={<Icon icon="lets-icons:check-fill" width={18} />}
              variant="faded"
              color="success"
            >
              已应用
            </Chip>
          ) : (
            <Chip
              startContent={
                setCurrentServerIdMutation.isPending ? (
                  <Icon icon="mdi:loading" width={18} />
                ) : (
                  <Icon icon="lets-icons:check-fill" width={18} />
                )
              }
              variant="faded"
              onClick={() => {
                if (!server.serverId) {
                  return;
                }
                setCurrentServerIdMutation.mutate({
                  serverId: server.serverId,
                });
              }}
              className="cursor-pointer"
            >
              {setCurrentServerIdMutation.isPending ? '修改中' : '应用我'}
            </Chip>
          )}
        </div>
      </CardHeader>
      <CardBody className="pt-0">
        {renderCell('服务器地址', server.serverHost)}
        {renderCell('数据库端口', server.dbPort)}
        {renderCell('数据库用户名', server.dbUsername)}
        {renderCell('数据库密码', '********')}
        {renderCell('数据 SDK 库', server.dbSdk)}
        {renderCell('数据 SDK 库', server.dbAdb)}
      </CardBody>
      <CardFooter className="grid grid-cols-2 gap-2">
        <Button
          color="danger"
          variant="solid"
          size="sm"
          isLoading={deleteMutation.isPending}
          onPress={() => {
            if (!server.serverId) {
              return;
            }
            deleteMutation.mutate({ serverId: server.serverId });
          }}
        >
          <Icon icon="mdi:delete" width={16} />
          删除
        </Button>
        <ServerConfigDrawer
          values={server}
          buttonProps={{
            size: 'sm',
            children: (
              <>
                <Icon icon="mdi:pencil" width={16} />
                编辑
              </>
            ),
          }}
        />
      </CardFooter>
    </Card>
  );
};

export const Route = createLazyFileRoute('/setting/')({
  component: RouteComponent,
});

function RouteComponent() {
  const serverConfigQuery = trpc.config.serverConfig.useQuery();

  const serverConfigList = serverConfigQuery.data?.serverConfigList ?? [];

  const renderServerList = () => {
    if (serverConfigQuery.error) {
      return <ErrorPlaceholder error={serverConfigQuery.error} />;
    }

    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {serverConfigList.map((server) => (
          <ServerItem
            key={server.serverId}
            server={server}
            inUseing={
              server.serverId === serverConfigQuery.data?.currentServerId
            }
          />
        ))}
        <ServerConfigDrawer
          buttonProps={{
            children: (
              <>
                <Icon icon="mdi:plus" width={64} />
                <div className="text-md text-default-600">添加一个新服务器</div>
              </>
            ),
            className:
              'w-full h-full flex flex-col items-center justify-center min-h-[260px]',
          }}
        />
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <Tabs aria-label="settings">
        <Tab key="server" title="服务器">
          <div className="flex flex-col gap-4">
            {!serverConfigQuery.data?.currentServerId && (
              <Alert
                color="warning"
                className="mb-4"
                title="友情提示"
                description="您还没有应用一个服务器，无法使用其他功能"
              />
            )}
            {renderServerList()}
          </div>
        </Tab>
        <Tab key="dummy" title="虚拟终端">
          <DummyConfig />
        </Tab>
      </Tabs>
    </div>
  );
}
