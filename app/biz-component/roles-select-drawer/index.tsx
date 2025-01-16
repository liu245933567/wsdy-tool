"use client";

import type { RoleInfoSimpleSchema } from "@wdt/schema";
import { useMemo, useState } from "react";
import { AVATAR_ENUM } from "@/config";
import { allRolesQueryOptions } from "@/config/query";
import { trpc } from "@/trpc";
import { Icon } from "@iconify/react";
import {
  Avatar,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  Input,
  Listbox,
  ListboxItem,
  Spinner,
  useDisclosure,
} from "@nextui-org/react";
import { useDebounce } from "ahooks";
import { useWindowSize } from "usehooks-ts";

export const RolesSelectDrawer = ({
  trigger,
  classnames,
  onSelect,
}: {
  trigger:
    | React.ReactNode
    | ((props: { onOpen: () => void }) => React.ReactNode);
  classnames?: {
    trigger?: string;
  };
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
              <div className="flex items-center gap-2">
                <Avatar
                  size="sm"
                  src={AVATAR_ENUM[`${item.clazz}_${item.gender}`]}
                />
                <div className="text-md">{item.roleName}</div>
                <div className="text-default-500">
                  @{item.account.replace("110001", "")}
                </div>
              </div>
              <div className="text-default-500">Lv.{item.level}</div>
            </div>
          </ListboxItem>
        )}
      </Listbox>
    );
  };

  return (
    <>
      <div className={classnames?.trigger} onClick={onOpen}>
        {typeof trigger === "function"
          ? trigger({
              onOpen,
            })
          : trigger}
      </div>
      <Drawer
        aria-label="roles-select-drawer"
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement="left"
        size="sm"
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
              <DrawerBody>{renderContent(onClose)}</DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};
