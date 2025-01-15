import { trpc, trpcQueryUtils } from "@/trpc";
import { createLazyFileRoute } from "@tanstack/react-router";
import { ServerConfigDrawer } from "./-components/server-config-drawer";
import { EmptyPlaceholder, ErrorPlaceholder } from "@/components";
import { WdServerConfigNextSchema } from "@wdt/schema";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Chip,
  Switch,
} from "@nextui-org/react";
import { Icon } from "@iconify/react";
import { toast } from "react-toastify";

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
      trpcQueryUtils.config.serverConfig.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "删除失败");
    },
  });

  const setCurrentServerIdMutation = trpc.config.setCurrentServerId.useMutation(
    {
      onSuccess: () => {
        trpcQueryUtils.config.serverConfig.invalidate();
      },
    }
  );

  return (
    <Card>
      <CardHeader className="text-md flex justify-between items-center">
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
              应用中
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
                setCurrentServerIdMutation.mutate({
                  serverId: server.serverId!,
                });
              }}
              className="cursor-pointer"
            >
              {setCurrentServerIdMutation.isPending ? "应用中" : "应用我"}
            </Chip>
          )}
        </div>
      </CardHeader>
      <CardBody className="pt-0">
        {renderCell("服务器地址", server.serverHost)}
        {renderCell("数据库端口", server.dbPort)}
        {renderCell("数据库用户名", server.dbUsername)}
        {renderCell("数据库密码", "********")}
        {renderCell("数据 SDK 库", server.dbSdk)}
        {renderCell("数据 SDK 库", server.dbAdb)}
      </CardBody>
      <CardFooter className="grid grid-cols-2 gap-2">
        <Button
          color="danger"
          variant="solid"
          size="sm"
          isLoading={deleteMutation.isPending}
          onPress={() => {
            deleteMutation.mutate({ serverId: server.serverId! });
          }}
        >
          <Icon icon="mdi:delete" width={16} />
          删除
        </Button>
        <ServerConfigDrawer
          values={server}
          trigger={
            <>
              <Icon icon="mdi:pencil" width={16} />
              编辑
            </>
          }
          buttonProps={{
            size: "sm",
          }}
        />
      </CardFooter>
    </Card>
  );
};

export const Route = createLazyFileRoute("/setting/")({
  component: RouteComponent,
});

function RouteComponent() {
  const serverConfigQuery = trpc.config.serverConfig.useQuery();

  const renderServerList = () => {
    if (serverConfigQuery.error) {
      return <ErrorPlaceholder error={serverConfigQuery.error} />;
    }

    if (
      !serverConfigQuery.data ||
      serverConfigQuery.data.serverConfigList.length === 0
    ) {
      return <EmptyPlaceholder message="暂无数据" />;
    }

    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {serverConfigQuery.data?.serverConfigList.map((server) => (
          <ServerItem
            key={server.serverId}
            server={server}
            inUseing={
              server.serverId === serverConfigQuery.data.currentServerId
            }
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <ServerConfigDrawer
        trigger="添加一个新的服务器"
        buttonProps={{
          color: "primary",
          className: "w-full",
        }}
      />

      <div>{renderServerList()}</div>
    </div>
  );
}
