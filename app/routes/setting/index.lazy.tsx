import { trpc } from "@/trpc";
import { createLazyFileRoute } from "@tanstack/react-router";
import { ServerConfigDrawer } from "./-components/server-config-drawer";
import { EmptyPlaceholder, ErrorPlaceholder } from "@/components";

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

    return serverConfigQuery.data?.serverConfigList.map((server) => (
      <div key={server.id}>{server.serverName}</div>
    ));
  };

  return (
    <div>
      <div>{renderServerList()}</div>

      <ServerConfigDrawer
        trigger="添加一个新的服务器"
        buttonProps={{
          color: "primary",
          className: "w-full",
        }}
        onSuccess={() => {}}
      />
    </div>
  );
}
