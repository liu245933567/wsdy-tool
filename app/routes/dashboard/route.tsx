import {
  DashboardSidebar,
  DashboardSidebarDrawer,
} from "@/biz-component/dashboard-sldebar";
import { NavPortal } from "@/components";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-grow">
      <div className="hidden border-r-small border-r-default-200 md:block dark:border-r-default-100">
        <DashboardSidebar />
      </div>
      <NavPortal>
        <DashboardSidebarDrawer
          buttonProps={{
            className: "md:hidden",
          }}
        />
      </NavPortal>

      <div className="flex-grow p-4">
        <Outlet />
      </div>
    </div>
  );
}
