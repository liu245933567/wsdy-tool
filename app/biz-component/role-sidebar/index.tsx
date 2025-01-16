import type { ButtonProps, ListboxItemProps } from "@nextui-org/react";
import type { Href } from "@react-types/shared";
import { useMemo } from "react";
import { cn } from "@/utils";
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

export const useRoleLinks = ({ gid }: { gid: string }) => {
  const navData = useMemo<ListboxItemProps[]>(() => {
    return [
      {
        children: "角色信息",
        href: "/role/$gid",
      },
      {
        children: "包裹管理",
        href: "/role/$gid/baggage/content-editor",
      },
      {
        children: "宠物管理",
        href: "/role/$gid/pet",
      },
      {
        children: "娃娃管理",
        href: "/role/$gid/child",
      },
      {
        children: "邮件管理",
        href: "/role/$gid/mail",
      },
      {
        children: "聊天管理",
        href: "/role/$gid/chat",
      },
      {
        children: "太阴之气",
        href: "/role/$gid/taiyin",
      },
      {
        children: "武魂精魄",
        href: "/role/$gid/wuhun",
      },
    ];
  }, []);

  const { pathname: resultPathname } = useLocation();

  const pathname = resultPathname.replace(gid, "$gid");

  const pathTitle = navData.find((item) => item.href === pathname)?.children;

  return {
    navData,
    pathTitle,
    pathname,
  };
};

interface RoleSidebarProps {
  gid: string;
  listboxItemProps?: ListboxItemProps;
  onHrefChange?: (href: Href) => void;
}

export function RoleSidebar({
  gid,
  listboxItemProps,
  onHrefChange,
}: RoleSidebarProps) {
  const { navData, pathname } = useRoleLinks({ gid });

  return (
    <div className="w-56 p-4">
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
                endContent={null}
                key={link.href}
                onPress={() => {
                  onHrefChange?.(link.href);
                }}
                {...link}
                {...listboxItemProps}
              />
            );
          })}
        </Listbox>
      </div>
    </div>
  );
}

interface RoleSidebarDrawerProps {
  gid: string;
  buttonProps?: ButtonProps;
}

export const RoleSidebarDrawer = ({
  gid,
  buttonProps,
}: RoleSidebarDrawerProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { pathTitle } = useRoleLinks({ gid });

  const { onPress, className, ...restButtonProps } = buttonProps ?? {};

  return (
    <>
      <Button
        onPress={(evt) => {
          onOpen();
          onPress?.(evt);
        }}
        {...restButtonProps}
        className={cn(className)}
      >
        {pathTitle ?? "山有扶苏"}
      </Button>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        closeButton={<span />}
        classNames={{
          body: "p-0",
        }}
        placement="left"
        className="w-56"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <RoleSidebar
                gid={gid}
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
