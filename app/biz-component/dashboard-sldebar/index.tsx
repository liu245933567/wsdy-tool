import { trpc } from "@/trpc";
import { cn } from "@/utils";
import { Icon } from "@iconify/react/dist/iconify.js";
import {
  Listbox,
  ListboxItem,
  Select,
  SelectItem,
  ListboxItemProps,
} from "@nextui-org/react";
import { useLocation } from "@tanstack/react-router";

/**
 * 管理面板布局
 * @returns 
 */
export const DashboardSidebar = () => {
  const serverConfig = trpc.config.serverConfig.useQuery();

  const links: ListboxItemProps[] = [
    {
      children: "首页",
      href: "/dashboard",
    },
    {
      children: "角色管理",
      href: "/dashboard/roles",
    },
    {
      children: "账号管理",
      href: "/dashboard/account",
    },
    {
      children: "批量发送",
      href: "/dashboard/batch-send",
    },
    {
      children: "虚拟玩家",
      href: "/dashboard/dummy",
    },
    {
      children: "聊天管理",
      href: "/dashboard/chat",
    },
    {
      children: "数据清理",
      href: "/dashboard/clean",
    },
    {
      children: "平衡道/武",
      href: "/dashboard/daoheng",
    },
    {
      children: "邮件管理",
      href: "/dashboard/mail",
    },
    {
      children: "排行管理",
      href: "/dashboard/rank",
    },
    {
      children: "其他功能",
      href: "/dashboard/other",
    },
  ];

  const configs = serverConfig.data?.serverConfigList || [];

  const selectedServerId = new Set([serverConfig.data?.currentServerId || ""]);

  const pathname = useLocation().pathname;

  return (
    <div className="w-60 p-4">
      <div className="flex items-center justify-center">
        <Select
          selectedKeys={selectedServerId}
          className="w-full"
          startContent={<Icon icon="mdi:server" />}
        >
          {configs.map((config) => {
            return (
              <SelectItem key={config.serverId} value={config.serverId}>
                {config.serverName}
              </SelectItem>
            );
          })}
        </Select>
      </div>
      <div>
        <Listbox
          className="list-none"
          classNames={{
            list: "items-center",
          }}
          hideSelectedIcon
          as="nav"
          itemClasses={{
            base: cn(
              "px-3 min-h-9 rounded-large h-[36px] data-[selected=true]:bg-default-100"
            ),
            title: cn(
              "text-small font-medium text-default-500 group-data-[selected=true]:text-foreground"
            ),
          }}
          aria-label="Listbox menu with icons"
          variant="faded"
          selectedKeys={[pathname]}
          selectionMode="single"
        >
          {links.map((link) => {
            return <ListboxItem key={link.href} endContent={null} {...link} />;
          })}
        </Listbox>
      </div>
    </div>
  );
};
