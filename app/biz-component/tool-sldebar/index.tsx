import type { ButtonProps, ListboxItemProps } from "@nextui-org/react";
import { useMemo } from "react";
import { trpc } from "@/trpc";
import { cn } from "@/utils";
import { Icon } from "@iconify/react/dist/iconify.js";
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  Listbox,
  ListboxItem,
  useDisclosure,
} from "@nextui-org/react";
import { useLocation } from "@tanstack/react-router";

export const useToolLinks = () => {
  const navData = useMemo<ListboxItemProps[]>(() => {
    return [
      {
        children: "Checksum 计算",
        href: "/tool/checksum",
      },
      {
        children: "LPC 编辑",
        href: "/tool/lpc",
      },
      {
        children: "ETC 打包",
        href: "/tool/etc-pak",
      },
    ];
  }, []);

  const pathname = useLocation().pathname;

  const pathTitle = navData.find((item) => item.href === pathname)?.children;

  return {
    navData,
    pathTitle,
    pathname,
  };
};

interface DashboardSidebarProps {
  listboxItemProps?: ListboxItemProps;
}

/**
 * 管理面板布局
 * @returns
 */
export const ToolSidebar = ({ listboxItemProps }: DashboardSidebarProps) => {
  const serverConfig = trpc.config.serverConfig.useQuery();

  const { navData, pathname } = useToolLinks();

  return (
    <Listbox
      className="list-none"
      classNames={{
        list: "items-center",
      }}
      hideSelectedIcon
      as="nav"
      itemClasses={{
        base: cn(
          "h-[36px] min-h-9 rounded-large px-3 data-[selected=true]:bg-default-100",
        ),
        title: cn(
          "text-small font-medium text-default-500 group-data-[selected=true]:text-foreground",
        ),
      }}
      aria-label="Listbox menu with icons"
      variant="faded"
      selectedKeys={[pathname]}
      selectionMode="single"
    >
      {navData.map((link) => {
        return (
          <ListboxItem
            aria-label={link.href}
            key={link.href}
            endContent={null}
            {...link}
            {...listboxItemProps}
          />
        );
      })}
    </Listbox>
  );
};

interface DashboardSidebarDrawerProps {
  buttonProps?: ButtonProps;
}

export const ToolSidebarDrawer = ({
  buttonProps,
}: DashboardSidebarDrawerProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { pathTitle } = useToolLinks();

  const { className, ...restButtonProps } = buttonProps ?? {};

  return (
    <>
      <Button
        onPress={onOpen}
        variant="light"
        startContent={<Icon icon="tabler:slash" width={16} />}
        endContent={<Icon icon="uil:arrow" className="rotate-90" width={14} />}
        className={cn("h-7", className)}
        {...restButtonProps}
      >
        {pathTitle ?? "山有扶苏"}
      </Button>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        closeButton={<span />}
        classNames={{
          body: "p-4",
        }}
        placement="left"
        className="w-56"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <ToolSidebar
                listboxItemProps={{
                  onPress() {
                    onClose();
                  },
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};
