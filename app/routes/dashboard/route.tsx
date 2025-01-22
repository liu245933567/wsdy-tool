import {
  DashboardSidebar,
  DashboardSidebarDrawer,
} from "@/biz-component/dashboard-sldebar";
import { FirstChildLayout } from "@/components/layout";
import { trpcQueryUtils } from "@/trpc";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
  beforeLoad: async () => {
    const serverConfig = await trpcQueryUtils.config.serverConfig.ensureData();

    if (
      serverConfig.currentServerId === undefined ||
      serverConfig.serverConfigList.length === 0
    ) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: "/setting" });
    }
  },
});

function RouteComponent() {
  return (
    <FirstChildLayout
      sidebar={<DashboardSidebar />}
      navPortal={
        <DashboardSidebarDrawer
          buttonProps={{
            className: "md:hidden",
          }}
        />
      }
    >
      <Outlet />
    </FirstChildLayout>
  );
}
