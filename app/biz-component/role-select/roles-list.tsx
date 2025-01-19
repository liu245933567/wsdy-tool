'use client';

import type { ButtonProps } from '@heroui/react';
import { useMemo, useState } from 'react';
import { RoleInfo } from '@/components/role-info';
import { allRolesQueryOptions } from '@/config/query';
import { trpc } from '@/trpc';
import { cn } from '@/utils';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Drawer,
  DrawerBody,
  DrawerContent,
  Input,
  Listbox,
  ListboxItem,
  Spinner,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useDebounce } from 'ahooks';
import { useIsClient, useWindowSize } from 'usehooks-ts';

export const RolesListPicker = ({
  selectGids,
  className,
  onSelect,
  cardProps,
}: {
  cardProps?: false;
  selectGids?: string[];
  className?: string;
  onSelect?: (gids: string[]) => void;
}) => {
  const { height } = useWindowSize();

  const allRolesQuery = trpc.roles.allRoles.useQuery(
    undefined,
    allRolesQueryOptions,
  );

  const [searchString, setSearchString] = useState<string>();
  const debouncedSearchString = useDebounce(searchString, { wait: 500 });

  const roles = useMemo(() => {
    if (!allRolesQuery.data) return [];

    if (!debouncedSearchString) return allRolesQuery.data.roleList;

    return allRolesQuery.data.roleList.filter(
      (item) =>
        item.account.includes(debouncedSearchString) ||
        item.roleName.includes(debouncedSearchString),
    );
  }, [allRolesQuery.data, debouncedSearchString]);

  const isClient = useIsClient();

  const renderContent = () => {
    if (allRolesQuery.isLoading || allRolesQuery.isFetching || !isClient) {
      return <Spinner />;
    }

    if (allRolesQuery.isError) {
      return <div>Error: {allRolesQuery.error.message}</div>;
    }

    return (
      <Listbox
        isVirtualized
        items={roles}
        selectedKeys={selectGids}
        selectionMode="multiple"
        onSelectionChange={(keys) => {
          const gids = Array.from(keys) as string[];
          onSelect?.(gids);
        }}
        virtualization={{
          maxListboxHeight: cardProps === false ? height - 100 : height - 174,
          itemHeight: 50,
        }}
        emptyContent={<div>没有角色</div>}
      >
        {(item) => (
          <ListboxItem key={item.gid} value={item.gid}>
            <RoleInfo data={item} />
          </ListboxItem>
        )}
      </Listbox>
    );
  };

  if (cardProps === false) {
    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <div>
          <Input
            size="sm"
            placeholder="输入账号或角色名匹配"
            value={searchString}
            className="max-w-xs"
            startContent={<Icon icon="mdi:magnify" />}
            onValueChange={(val) => setSearchString(val)}
          />
        </div>
        <div className="flex-grow">{renderContent()}</div>
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-col gap-1 pb-0">
        <Input
          size="sm"
          placeholder="输入账号或角色名匹配"
          value={searchString}
          className="max-w-xs"
          startContent={<Icon icon="mdi:magnify" />}
          onValueChange={(val) => setSearchString(val)}
        />
      </CardHeader>
      <CardBody className="px-2">{renderContent()}</CardBody>
    </Card>
  );
};

export const RolesListPickerDrawer = ({
  buttonProps,
  selectGids,
  onSelect,
}: {
  buttonProps?: ButtonProps;
  selectGids?: string[];
  onSelect?: (gids: string[]) => void;
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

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
        角色列表
      </Button>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        classNames={{
          body: 'p-4',
        }}
        placement="left"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {() => (
            <DrawerBody>
              <RolesListPicker
                cardProps={false}
                selectGids={selectGids}
                className="h-full"
                onSelect={(gids) => {
                  onSelect?.(gids);
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};
