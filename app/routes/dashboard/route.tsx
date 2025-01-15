import {
  DashboardSidebar,
  DashboardSidebarDrawer,
} from "@/biz-component/dashboard-sldebar";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const CurrentPortal = ({ children }: { children: React.ReactNode }) => {
  const [container, setContainer] = useState<HTMLElement>();

  useEffect(() => {
    setContainer(document.getElementById("out-nav") as HTMLElement);
  }, []);

  return container ? createPortal(children, container) : null;
};

export const Route = createFileRoute("/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex-grow flex">
      <div className="hidden md:block border-r-small border-r-default-200 dark:border-r-default-100">
        <DashboardSidebar />
      </div>
      <CurrentPortal>
        <DashboardSidebarDrawer
          buttonProps={{
            className: "md:hidden",
          }}
        />
      </CurrentPortal>

      <div className="flex-grow p-4">
        <Outlet />
      </div>
    </div>
  );
}
