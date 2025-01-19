'use client';

import type { ButtonProps } from '@heroui/react';
import type { RoleInfoSimpleSchema } from '@wdt/schema';
import { useMemo, useState } from 'react';
import { AVATAR_ENUM } from '@/config';
import { allRolesQueryOptions } from '@/config/query';
import { trpc } from '@/trpc';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  Input,
  Listbox,
  ListboxItem,
  Spinner,
  useDisclosure,
  User,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useDebounce } from 'ahooks';
import { useWindowSize } from 'usehooks-ts';

export const RolesSelectDrawer = ({
  children,
  buttonProps,
  onSelect,
}: {
  children: React.ReactNode;
  buttonProps?: ButtonProps;
  onSelect?: (item: RoleInfoSimpleSchema) => void;
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const { height } = useWindowSize();

  const { data, isPending, isFetching, isLoading, isError, error } =
    trpc.roles.allRoles.useQuery(undefined, allRolesQueryOptions);

  const [searchString, setSearchString] = useState<string>();

  const debouncedSearchString = useDebounce(searchString, { wait: 500 });

  const roles = useMemo(() => {
    if (!data?.roleList) return [];

    if (!debouncedSearchString) return data.roleList;

    return data.roleList.filter(
      (item) =>
        item.account.includes(debouncedSearchString) ||
        item.roleName.includes(debouncedSearchString),
    );
  }, [data, debouncedSearchString]);

  const renderContent = (onClose: () => void) => {
    if (isLoading || isFetching || isPending) {
      return <Spinner />;
    }

    if (isError) {
      return <div>Error: {error.message}</div>;
    }

    return (
      <Listbox
        isVirtualized
        items={roles}
        virtualization={{
          maxListboxHeight: height - 80,
          itemHeight: 40,
        }}
        emptyContent={<div>没有角色</div>}
      >
        {(item) => (
          <ListboxItem
            key={item.gid}
            value={item.gid}
            onPress={() => {
              onClose();
              onSelect?.(item);
            }}
          >
            <div className="flex items-center justify-between">
              <User
                avatarProps={{
                  size: 'sm',
                  radius: 'sm',
                  src: AVATAR_ENUM[`${item.clazz}_${item.gender}`],
                }}
                name={item.roleName}
                description={`@${item.account.replace('110001', '')}`}
              />
              <div className="text-tiny">Lv.{item.level}</div>
            </div>
          </ListboxItem>
        )}
      </Listbox>
    );
  };

  return (
    <>
      <Button
        onPress={() => {
          onOpen();
        }}
        {...buttonProps}
      >
        {children}
      </Button>
      <Drawer
        aria-label="roles-select-drawer"
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement="left"
        size="sm"
        className="w-56"
        closeButton={<span />}
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1 pb-0">
                <Input
                  size="sm"
                  aria-label="查询角色"
                  placeholder="输入账号或角色名匹配"
                  value={searchString}
                  className="max-w-xs"
                  startContent={<Icon icon="mdi:magnify" />}
                  onValueChange={(val) => setSearchString(val)}
                />
              </DrawerHeader>
              <DrawerBody className="px-0">{renderContent(onClose)}</DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};
