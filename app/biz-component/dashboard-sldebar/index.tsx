import type { ButtonProps, ListboxItemProps } from '@heroui/react';
import { useMemo } from 'react';
import { trpc, trpcQueryUtils } from '@/trpc';
import { cn } from '@/utils';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  Listbox,
  ListboxItem,
  Select,
  SelectItem,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useLocation } from '@tanstack/react-router';

export const useDashboardLinks = () => {
  const navData = useMemo<ListboxItemProps[]>(() => {
    return [
      {
        children: '首页',
        href: '/dashboard',
      },
      {
        children: '角色管理',
        href: '/dashboard/roles',
      },
      {
        children: '账号管理',
        href: '/dashboard/account',
      },
      {
        children: '批量发送',
        href: '/dashboard/batch-send',
      },
      {
        children: '虚拟玩家',
        href: '/dashboard/dummy',
      },
      {
        children: '聊天管理',
        href: '/dashboard/chat',
      },
      {
        children: '数据清理',
        href: '/dashboard/clean',
      },
      {
        children: '平衡道/武',
        href: '/dashboard/daoheng',
      },
      {
        children: '邮件管理',
        href: '/dashboard/mail',
      },
      {
        children: '上线邮件',
        href: '/dashboard/gift-mail',
      },
      {
        children: '操作记录',
        href: '/dashboard/action-record',
      },
      {
        children: '自定义邮件',
        href: '/dashboard/custom-mail',
      },
      // {
      //   children: '喊话管理',
      //   href: '/dashboard/tell',
      // },
      {
        children: '其他功能',
        href: '/dashboard/other',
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
export const DashboardSidebar = ({
  listboxItemProps,
}: DashboardSidebarProps) => {
  const serverConfig = trpc.config.serverConfig.useQuery();

  const configs = serverConfig.data?.serverConfigList ?? [];

  const selectedServerId = new Set([serverConfig.data?.currentServerId ?? '']);

  const { navData, pathname } = useDashboardLinks();

  const setCurrentServerIdMutation = trpc.config.setCurrentServerId.useMutation(
    {
      onSuccess() {
        void trpcQueryUtils.invalidate();
      },
    },
  );

  return (
    <div>
      <div className="flex items-center justify-center">
        <Select
          aria-label="server-select"
          selectedKeys={selectedServerId}
          className="w-full"
          startContent={<Icon icon="mdi:server" />}
          selectionMode="single"
          isLoading={setCurrentServerIdMutation.isPending}
          isDisabled={setCurrentServerIdMutation.isPending}
          onSelectionChange={(value) => {
            const val = [...value].pop() as string;

            setCurrentServerIdMutation.mutate({
              serverId: val,
            });
          }}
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
            list: 'items-center',
          }}
          hideSelectedIcon
          as="nav"
          itemClasses={{
            base: cn(
              'h-[36px] min-h-9 rounded-large px-3 data-[selected=true]:bg-default-100',
            ),
            title: cn(
              'text-small font-medium text-default-500 group-data-[selected=true]:text-foreground',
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
      </div>
    </div>
  );
};

interface DashboardSidebarDrawerProps {
  buttonProps?: ButtonProps;
}

export const DashboardSidebarDrawer = ({
  buttonProps,
}: DashboardSidebarDrawerProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { pathTitle } = useDashboardLinks();

  const { className, ...restButtonProps } = buttonProps ?? {};

  return (
    <>
      <Button
        onPress={onOpen}
        variant="light"
        startContent={<Icon icon="tabler:slash" width={16} />}
        endContent={<Icon icon="uil:arrow" className="rotate-90" width={14} />}
        className={cn('h-7', className)}
        {...restButtonProps}
      >
        {pathTitle ?? '山有扶苏'}
      </Button>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        closeButton={<span />}
        classNames={{
          body: 'p-4',
        }}
        placement="left"
        className="w-56"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <DashboardSidebar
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
