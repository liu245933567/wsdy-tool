import { ToolSidebar, ToolSidebarDrawer } from "@/biz-component/tool-sldebar";
import { FirstChildLayout } from "@/components/layout";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/tool")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <FirstChildLayout
      sidebar={<ToolSidebar />}
      navPortal={
        <ToolSidebarDrawer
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
