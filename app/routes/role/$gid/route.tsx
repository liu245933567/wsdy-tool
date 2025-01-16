import type { Href } from "@react-types/shared";
import { useRef } from "react";
import { RoleSidebar } from "@/biz-component/role-sidebar";
import { RolesSelectDrawer } from "@/biz-component/roles-select-drawer";
import { NavPortal } from "@/components";
import { trpc } from "@/trpc";
import { Icon } from "@iconify/react";
import {
  Avatar,
  BreadcrumbItem,
  Breadcrumbs,
  Skeleton,
} from "@nextui-org/react";
import { createFileRoute, Outlet, useRouter } from "@tanstack/react-router";

export const Route = createFileRoute("/role/$gid")({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const beforeHref = useRef<Href>("/role/$gid");

  const roleInfoQuery = trpc.role.info.useQuery({ gid });

  const router = useRouter();

  const renderRoleName = () => {
    if (roleInfoQuery.isFetching || !roleInfoQuery.data) {
      return (
        <BreadcrumbItem>
          <Skeleton className="h-6 w-24" />
        </BreadcrumbItem>
      );
    }

    return (
      <BreadcrumbItem
        startContent={
          <Avatar
            src="http://img.gyyxcdn.cn/qibao/Images/itemImages/6001.jpg"
            className="mr-2 h-6 w-6 text-tiny"
          />
        }
        endContent={<Icon icon="gg:select" width={16} />}
      >
        <RolesSelectDrawer
          onSelect={({ gid }) => {
            void router.navigate({
              to: beforeHref.current as "/role/$gid",
              params: {
                gid,
              },
            });
          }}
          trigger={
            <div>
              {roleInfoQuery.data.roleName} Lv.{roleInfoQuery.data.level}
            </div>
          }
        />
      </BreadcrumbItem>
    );
  };

  return (
    <div className="flex flex-grow">
      <div className="hidden border-r-small border-r-default-200 md:block dark:border-r-default-100">
        <RoleSidebar
          gid={gid}
          onHrefChange={(href) => {
            beforeHref.current = href;
          }}
        />
      </div>
      <NavPortal>
        <Breadcrumbs className="ml-4">
          <BreadcrumbItem href="/dashboard/roles">角色列表</BreadcrumbItem>
          {renderRoleName()}
        </Breadcrumbs>
      </NavPortal>
      <div className="flex-grow p-4">
        <Outlet />
      </div>
    </div>
  );
}
