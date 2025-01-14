import { trpc } from "@/trpc";
import { Button } from "@nextui-org/react";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/setting/")({
  component: RouteComponent,
});

function RouteComponent() {
  const serverConfigQuery = trpc.config.serverConfig.useQuery();

  return (
    <div>
      <div>
        <Button onPress={() => serverConfigQuery.refetch()}>刷新</Button>
      </div>
      <div>{JSON.stringify(serverConfigQuery.data)}</div>
      <div>{JSON.stringify(serverConfigQuery.error?.message)}</div>
    </div>
  );
}
