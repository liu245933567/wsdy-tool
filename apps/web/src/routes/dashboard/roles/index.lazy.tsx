'use client';

import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
} from '@tanstack/react-table';
import type { RoleInfoSimpleSchema } from '@wdt/schema';
import React, { useMemo, useRef, useState } from 'react';
import { EmptyIcon } from '@/components';
import { RoleInfo, RoleInfoSkeleton } from '@/components/role-info';
import { allRolesQueryOptions } from '@/config/query';
import { trpc } from '@/trpc';
import {
  Button,
  Card,
  CardBody,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Radio,
  RadioGroup,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { createLazyFileRoute, Link } from '@tanstack/react-router';
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { produce } from 'immer';
import { debounce } from 'lodash-es';
import { toast } from 'react-toastify';
import { useIsClient } from 'usehooks-ts';

const ListWrapper = ({
  children,
}: {
  children: React.ReactNode | React.ReactNode[];
}) => {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {children}
    </div>
  );
};

export const Route = createLazyFileRoute('/dashboard/roles/')({
  component: RouteComponent,
});

function RouteComponent() {
  const allRolesQuery = trpc.roles.allRoles.useQuery(
    undefined,
    allRolesQueryOptions,
  );

  const isClient = useIsClient();

  const onLineNumber = React.useMemo(() => {
    return (
      allRolesQuery.data?.roleList.filter((item) => item.status === 1).length ??
      0
    );
  }, [allRolesQuery.data]);

  const kickoffAllMutation = trpc.dummy.kickoffAll.useMutation({
    onSuccess: () => {
      toast.success('操作成功请刷新后查看');
      void allRolesQuery.refetch();
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([
    { id: 'level', desc: true },
  ]);

  const columns = useMemo<ColumnDef<RoleInfoSimpleSchema>[]>(() => {
    return [
      {
        accessorFn: (row) => `${row.account} ${row.roleName}`,
        id: 'accountstring',
      },
      {
        accessorFn: (row) => `${row.gender}`,
        id: 'gender',
      },
      {
        accessorKey: 'level',
      },
      {
        accessorFn: (row) => `${row.clazz}`,
        id: 'clazz',
      },
      {
        accessorFn: (row) => `${row.status}`,
        id: 'status',
      },
      {
        accessorKey: 'ability',
      },
    ];
  }, []);

  const dataSource = useMemo(() => {
    return allRolesQuery.data?.roleList ?? [];
  }, [allRolesQuery.data]);

  const table = useReactTable<RoleInfoSimpleSchema>({
    data: dataSource,
    columns,
    initialState: {
      pagination: { pageSize: 30 },
    },
    state: {
      columnFilters,
      sorting,
    },
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const { mutate: kickoffMutate } = trpc.dummy.kickoff.useMutation({
    onSuccess: () => {
      toast.success('操作成功请刷新后查看');
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const changeColumnFilters = (
    id: string,
    value: string | number | undefined,
  ) => {
    setColumnFilters(
      produce((draft) => {
        const index = columnFilters.findIndex((c) => c.id === id);

        if (value === undefined) {
          if (index !== -1) {
            draft.splice(index, 1);
          }
          return;
        }

        if (index === -1) {
          draft.push({
            id,
            value,
          });
        } else {
          if (draft[index]) {
            draft[index].value = value;
          }
        }
      }),
    );
  };

  const debouncedSearch = useRef(
    debounce((query: string) => {
      changeColumnFilters('accountstring', query);
    }, 1000),
  );

  const renderHeader = () => {
    return (
      <div className="flex w-full gap-2">
        <Input
          size="sm"
          placeholder="匹配账号或角色名"
          endContent={<Icon icon="ion:search-outline" width={18} />}
          onValueChange={(val) => {
            debouncedSearch.current(val);
          }}
        />
        <div>
          <Popover placement="bottom">
            <PopoverTrigger>
              <Button
                className="bg-default-100 text-default-800"
                size="sm"
                startContent={
                  <Icon
                    className="text-default-400"
                    icon="solar:tuning-2-linear"
                    width={16}
                  />
                }
              >
                筛选
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="flex w-full flex-col gap-6 px-2 py-4">
                <RadioGroup
                  size="sm"
                  orientation="horizontal"
                  label="在线状态"
                  value={(() => {
                    const item = columnFilters.find((c) => c.id === 'status');
                    return item ? (item.value as string) : 'all';
                  })()}
                  onValueChange={(v) => {
                    changeColumnFilters('status', v === 'all' ? undefined : v);
                  }}
                >
                  <Radio value="all">所有</Radio>
                  <Radio value="0">离线</Radio>
                  <Radio value="1">在线</Radio>
                </RadioGroup>
                <RadioGroup
                  size="sm"
                  orientation="horizontal"
                  label="性别"
                  value={(() => {
                    const item = columnFilters.find((c) => c.id === 'gender');
                    return item ? (item.value as string) : 'all';
                  })()}
                  onValueChange={(v) => {
                    changeColumnFilters('gender', v === 'all' ? undefined : v);
                  }}
                >
                  <Radio value="all">所有</Radio>
                  <Radio value="1">男</Radio>
                  <Radio value="2">女</Radio>
                </RadioGroup>
                <RadioGroup
                  size="sm"
                  orientation="horizontal"
                  label="门派"
                  value={(() => {
                    const item = columnFilters.find((c) => c.id === 'clazz');
                    return item ? (item.value as string) : 'all';
                  })()}
                  onValueChange={(v) => {
                    changeColumnFilters('clazz', v === 'all' ? undefined : v);
                  }}
                >
                  <Radio value="all">所有</Radio>
                  <Radio value="1">金</Radio>
                  <Radio value="2">木</Radio>
                  <Radio value="3">水</Radio>
                  <Radio value="4">火</Radio>
                  <Radio value="5">土</Radio>
                </RadioGroup>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Dropdown>
            <DropdownTrigger>
              <Button
                className="bg-default-100 text-default-800"
                size="sm"
                startContent={
                  <Icon
                    className="text-default-400"
                    icon="solar:sort-linear"
                    width={16}
                  />
                }
              >
                排序
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              aria-label="Sort"
              selectionMode="single"
              selectedKeys={sorting.map(
                (s) => `${s.id}-${s.desc ? 'desc' : 'asc'}`,
              )}
              items={[
                {
                  id: 'level',
                  key: 'level-desc',
                  desc: true,
                  name: '等级(从高到低)',
                },
                {
                  id: 'level',
                  key: 'level-asc',
                  desc: false,
                  name: '等级(低到高)',
                },
                {
                  id: 'ability',
                  key: 'ability-desc',
                  desc: true,
                  name: '道行(从高到低)',
                },
                {
                  id: 'ability',
                  key: 'ability-asc',
                  desc: false,
                  name: '道行(低到高)',
                },
              ]}
            >
              {(item) => (
                <DropdownItem
                  key={item.key}
                  onPress={() => {
                    table.setSorting([
                      {
                        ...item,
                      },
                    ]);
                  }}
                >
                  {item.name}
                </DropdownItem>
              )}
            </DropdownMenu>
          </Dropdown>
        </div>

        <div>
          <Button
            color="primary"
            size="sm"
            onPress={() => {
              void allRolesQuery.refetch();
            }}
          >
            <Icon icon="material-symbols:refresh" width={16} />
            刷新
          </Button>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (allRolesQuery.error) {
      return (
        <div className="flex h-64 items-center justify-center">
          <Icon icon="ic:baseline-error-outline" width={24} />
          <div className="text-error-500 ml-2 text-sm">
            {allRolesQuery.error.message || '查询角色失败了~'}
          </div>
        </div>
      );
    }

    if (allRolesQuery.isPending || allRolesQuery.isFetching || !isClient) {
      return (
        <ListWrapper>
          {Array.from({ length: 20 }).map((_, index) => (
            <Card key={index}>
              <CardBody className="py-2">
                <RoleInfoSkeleton />
              </CardBody>
            </Card>
          ))}
        </ListWrapper>
      );
    }

    const list = table.getRowModel().rows.map((item) => item.original);

    if (list.length === 0) {
      return (
        <div className="mx-auto flex flex-col items-center gap-2 py-8">
          <EmptyIcon size={48} />
          <div className="text-sm text-default-600">没有匹配到相应的数据</div>
        </div>
      );
    }

    return (
      <ListWrapper>
        {list.map((roleItem) => {
          const { gid } = roleItem;
          return (
            <Card key={roleItem.gid}>
              <CardBody className="py-2 pr-1">
                <div className="flex items-center gap-1">
                  <div className="flex-grow">
                    <Link to="/role/$gid" params={{ gid }}>
                      <RoleInfo data={roleItem} />
                    </Link>
                  </div>
                  <div>
                    <Dropdown>
                      <DropdownTrigger>
                        <Button size="sm" isIconOnly variant="light">
                          <Icon
                            icon="bi:chat-dots-fill"
                            width={16}
                            className="text-default-400"
                          />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu aria-label="meum">
                        {[
                          ...[
                            {
                              href: '/role/$gid/baggage/send-horcrux',
                              name: '发送魂器',
                            },
                            {
                              href: '/role/$gid/baggage/send-jewelry',
                              name: '发送首饰',
                            },
                            {
                              href: '/role/$gid/baggage/send-equipment',
                              name: '发送装备',
                            },
                            {
                              href: '/role/$gid/child',
                              name: '领养娃娃',
                            },
                            {
                              href: '/role/$gid/pet',
                              name: '编辑宠物',
                            },
                            {
                              href: '/role/$gid/mail',
                              name: '发送邮件',
                            },
                            {
                              href: '/role/$gid/taiyin',
                              name: '发送太阴之气',
                            },
                            {
                              href: '/role/$gid/wuhun',
                              name: '发送武魂精魄',
                            },
                            {
                              href: '/role/$gid/chat',
                              name: '查看聊天记录',
                            },
                          ].map((item, index) => (
                            <DropdownItem
                              key={item.href}
                              showDivider={index === 7}
                            >
                              <Link
                                to={item.href}
                                params={{ gid: roleItem.gid }}
                                className="block"
                              >
                                {item.name}
                              </Link>
                            </DropdownItem>
                          )),
                          <DropdownItem
                            key="kickoff"
                            color="danger"
                            className="text-danger"
                            onPress={() => {
                              kickoffMutate({
                                gid: roleItem.gid,
                                roleName: roleItem.roleName,
                                account: roleItem.account,
                              });
                            }}
                          >
                            踢下线
                          </DropdownItem>,
                        ]}
                      </DropdownMenu>
                    </Dropdown>
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </ListWrapper>
    );
  };

  const renderFooter = () => {
    const rowsLength = table.getPrePaginationRowModel().rows.length;

    if (
      allRolesQuery.isFetching ||
      !isClient ||
      rowsLength === 0 ||
      allRolesQuery.error
    ) {
      return null;
    }
    const filterText =
      columnFilters.length > 0 ? `匹配出 ${rowsLength} 条数据, ` : '';
    return (
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="text-xs">
          {filterText}共 {allRolesQuery.data?.roleList.length ?? 0}
          位角色，在线人数
          {onLineNumber}
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            color="danger"
            isLoading={kickoffAllMutation.isPending}
            onPress={() => {
              kickoffAllMutation.mutate();
            }}
          >
            全体下线
          </Button>
          <Pagination
            isCompact
            showControls
            showShadow
            size="sm"
            color="primary"
            page={table.getState().pagination.pageIndex + 1}
            total={table.getPageCount()}
            onChange={(page) => table.setPageIndex(page - 1)}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex gap-4">{renderHeader()}</div>

      <div className="flex-grow overflow-y-auto">{renderContent()}</div>

      {renderFooter()}
    </div>
  );
}
