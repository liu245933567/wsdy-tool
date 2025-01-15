import { DashboardSidebar } from "@/biz-component/dashboard-sldebar";
import { Divider } from "@nextui-org/react";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex-grow flex ">
      <div className="border-r-small border-r-default-200 dark:border-r-default-100">
        <DashboardSidebar />
      </div>
      {/* <div>
        <Divider orientation="vertical" className="h-full" />
      </div> */}

      <div className="flex-grow p-4">
        <Outlet />
      </div>
    </div>
  );
}
