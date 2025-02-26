import type { ButtonProps, ListboxItemProps } from '@heroui/react';
import type { Href } from '@react-types/shared';
import { useMemo } from 'react';
import { CLAZZ_S, GENDER } from '@/config';
import { trpc } from '@/trpc';
import { pointsToYearsDaysPoints } from '@/utils';
import {
  Button,
  Chip,
  cn,
  Divider,
  Drawer,
  DrawerBody,
  DrawerContent,
  Listbox,
  ListboxItem,
  useDisclosure,
  User,
} from '@heroui/react';
import { useLocation } from '@tanstack/react-router';
import { toast } from 'react-toastify';

export const useRoleLinks = ({ gid }: { gid: string }) => {
  const navData = useMemo<ListboxItemProps[]>(() => {
    return [
      {
        children: '角色信息',
        href: '/role/$gid',
      },
      {
        children: '包裹管理',
        href: '/role/$gid/baggage/content-editor',
      },
      {
        children: '宠物管理',
        href: '/role/$gid/pet',
      },
      {
        children: '娃娃管理',
        href: '/role/$gid/child',
      },
      {
        children: '邮件管理',
        href: '/role/$gid/mail',
      },
      {
        children: '聊天管理',
        href: '/role/$gid/chat',
      },
      {
        children: '太阴之气',
        href: '/role/$gid/taiyin',
      },
      {
        children: '武魂精魄',
        href: '/role/$gid/wuhun',
      },
    ];
  }, []);

  const { pathname: resultPathname } = useLocation();

  const pathname = resultPathname.replace(gid, '$gid');

  const pathTitle = navData.find((item) => item.href === pathname)?.children;

  return {
    navData,
    pathTitle,
    pathname,
  };
};

const BannerInfo = ({ gid }: { gid: string }) => {
  const roleInfoQuery = trpc.role.info.useQuery({ gid });

  const kickoffMutation = trpc.dummy.kickoff.useMutation({
    onSuccess: () => {
      toast.success('操作成功');

      setTimeout(() => {
        void roleInfoQuery.refetch();
      }, 2500);
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  if (!roleInfoQuery.data) {
    return null;
  }

  const { clazz, gender, ability, account, roleName, level, status } =
    roleInfoQuery.data;

  return (
    <div className="flex flex-col gap-2 pl-4">
      <div className="relative">
        <User
          avatarProps={{
            className: 'hidden',
          }}
          description={`${CLAZZ_S[clazz]}${GENDER[gender]} Lv.${level}@${account.replace('110001', '')}`}
          name={
            <div>
              <span>{roleName}</span>
              <span className={cn('text-tiny text-default-500 ml-1')}>
                {pointsToYearsDaysPoints(ability)}
              </span>
            </div>
          }
        />
        <Chip
          color={status === 1 ? 'primary' : 'danger'}
          size="sm"
          variant="dot"
          className="absolute top-[24px] right-0 h-4 border-none p-0"
        >
          {status === 1 ? '在线' : '离线'}
        </Chip>
      </div>

      {status === 1 && (
        <Button
          color="danger"
          variant="flat"
          size="sm"
          onPress={() => {
            kickoffMutation.mutate({
              gid: gid,
              roleName: roleName,
              account: account,
            });
          }}
        >
          强踢下线
        </Button>
      )}

      <Divider />
    </div>
  );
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
    <div>
      <BannerInfo gid={gid} />
      <Listbox
        className="list-none"
        classNames={{
          list: 'items-center',
        }}
        hideSelectedIcon
        as="nav"
        itemClasses={{
          base: cn(
            'rounded-large data-[selected=true]:bg-default-100 h-[36px] min-h-9 px-3',
          ),
          title: cn(
            'text-small text-default-500 group-data-[selected=true]:text-foreground font-medium',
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
        {pathTitle ?? '山有扶苏'}
      </Button>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        closeButton={<span />}
        classNames={{
          body: 'px-2 py-4',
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
