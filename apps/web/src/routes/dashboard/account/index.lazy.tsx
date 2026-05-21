import type { ColumnDef, ColumnFiltersState } from '@tanstack/react-table';
import type { RoleInfoSimpleSchema, WdAccountInfoSchema } from '@wdt/schema';
import { useEffect, useMemo, useState } from 'react';
import WdAccountChargeOnlineModal from '@/biz-component/account-charge-online';
import WdAdbAccountInfoEditModal from '@/biz-component/account-info-change';
import WdAccountPassChangeModal from '@/biz-component/account-pass-change';
import WdAccountRegModal from '@/biz-component/account-reg-modal';
import { EmptyIcon } from '@/components';
import { RoleInfo } from '@/components/role-info';
import { AVATAR_ENUM } from '@/config';
import { allRolesQueryOptions } from '@/config/query';
import { trpc, trpcQueryUtils } from '@/trpc';
import {
  Avatar,
  AvatarGroup,
  Button,
  Chip,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Pagination,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { createLazyFileRoute, Link } from '@tanstack/react-router';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import dayjs from 'dayjs';
import { produce } from 'immer';
import numeral from 'numeral';
import { toast } from 'react-toastify';
import { useIsClient } from 'usehooks-ts';

enum ActionType {
  CHARGE,
  INFO_EDIT,
  PASS_CHANGE,
}

const RoleAvatar = ({
  role,
  account,
  password,
}: {
  role: RoleInfoSimpleSchema;
  password: string;
  account: string;
}) => {
  const dummyRegisterMutation = trpc.dummy.register.useMutation({
    onSuccess: () => {
      void trpcQueryUtils.dummy.dummyConfigList.invalidate();
      toast.success('已添加到虚拟终端');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Tooltip
      content={
        <div className="flex w-60 flex-col gap-3 py-3">
          <div className="pl-3">
            <Link to="/role/$gid" params={{ gid: role.gid }}>
              <RoleInfo data={role} />
            </Link>
          </div>

          <Button
            size="sm"
            className="w-full"
            isLoading={dummyRegisterMutation.isPending}
            onPress={() => {
              dummyRegisterMutation.mutate({
                gid: role.gid,
                account: account,
                password: password,
              });
            }}
          >
            添加到虚拟终端
          </Button>
          <Button size="sm" className="w-full" isDisabled>
            转移角色
          </Button>
          <Button size="sm" color="danger" className="w-full" isDisabled>
            删除角色
          </Button>
        </div>
      }
    >
      <Avatar size="sm" src={AVATAR_ENUM[`${role.clazz}_${role.gender}`]} />
    </Tooltip>
  );
};

export const AccountTable = ({
  dataSource,
  isLoading,
  roleDataSource,
  onRefresh,
}: {
  dataSource?: WdAccountInfoSchema[];
  roleDataSource?: RoleInfoSimpleSchema[];
  isLoading?: boolean;
  onRefresh?: () => void;
}) => {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const [actionPayload, setActionPayload] = useState<{
    type: ActionType;
    payload: WdAccountInfoSchema & {
      roles: RoleInfoSimpleSchema[];
    };
  }>();

  const {
    isOpen: isRegOpen,
    onOpen: onRegOpen,
    onClose: onRegClose,
  } = useDisclosure();

  const accountRoleMap = useMemo(() => {
    if (!roleDataSource) {
      return {};
    }

    const result: Record<string, RoleInfoSimpleSchema[]> = {};

    roleDataSource.forEach((item) => {
      const { account } = item;

      if (!result[account]) {
        result[account] = [];
      }

      result[account].push(item);
    });

    return result;
  }, [roleDataSource]);

  const columns = useMemo<ColumnDef<WdAccountInfoSchema>[]>(() => {
    return [
      {
        header: '账号',
        accessorKey: 'realAccount',
      },
      {
        header: '拥有角色',
        accessorKey: 'roles',
        enableSorting: false,
        cell(props) {
          const account = props.row.original.account;

          const roles = accountRoleMap[account];

          if (!roles || roles.length === 0) {
            return '暂无角色';
          }

          if (roles.length === 1 && roles[0]) {
            return (
              <RoleAvatar
                account={props.row.original.realAccount}
                password={props.row.original.password}
                role={roles[0]}
              />
            );
          }

          return (
            <AvatarGroup size="sm" isBordered>
              {roles.map((role) => (
                <RoleAvatar
                  key={role.gid}
                  account={props.row.original.realAccount}
                  password={props.row.original.password}
                  role={role}
                />
              ))}
            </AvatarGroup>
          );
        },
      },
      {
        header: '账号权限',
        accessorKey: 'privilege',
        cell(props) {
          const value = props.getValue() as number;

          return (
            <Chip
              size="sm"
              color={
                value === 1000
                  ? 'danger'
                  : value === 300
                    ? 'warning'
                    : 'default'
              }
            >
              <span className="inline-block w-8 text-center">{value}</span>
            </Chip>
          );
        },
      },
      {
        header: '金元宝',
        accessorKey: 'goldCoinTotal',
        cell(props) {
          return numeral(props.getValue()).format('0,0');
        },
      },
      {
        header: '最后上线时间',
        accessorKey: 'lastLoginTime',
        sortingFn: 'datetime',
        cell(props) {
          return props.getValue()
            ? dayjs(props.getValue() as string, 'YYYYMMDDHHmmss').format(
                'YYYY-MM-DD HH:mm',
              )
            : '无';
        },
      },
      {
        header: '密码',
        accessorKey: 'password',
        enableSorting: false,
        cell(props) {
          return (
            <Tooltip
              content={
                <div className="p-4">密码为: {props.getValue() as string}</div>
              }
            >
              <Button size="sm" isIconOnly variant="light">
                <Icon icon="material-symbols:key" width={20} />
              </Button>
            </Tooltip>
          );
        },
      },
      {
        header: () => <div className="flex justify-end">操作</div>,
        accessorKey: 'actions',
        enableSorting: false,
        cell(props) {
          const accountInfo = props.row.original;

          const disabledKeys: string[] = ['delete'];

          const roles = accountRoleMap[accountInfo.account];

          if (!roles || roles.length === 0) {
            disabledKeys.push('charge-online');
          }

          if (accountInfo.notInit) {
            disabledKeys.push('charge-online', 'change-access');
          }

          const callFn = (type: ActionType) => {
            setActionPayload({
              type,
              payload: {
                ...accountInfo,
                roles: roles || [],
              },
            });
          };

          return (
            <div className="relative flex items-center justify-end gap-2">
              <Dropdown className="border-1 border-default-200 bg-background">
                <DropdownTrigger>
                  <Button isIconOnly radius="full" size="sm" variant="light">
                    <Icon
                      icon="humbleicons:dots-vertical"
                      width={20}
                      className="text-default-400"
                    />
                  </Button>
                </DropdownTrigger>
                <DropdownMenu disabledKeys={disabledKeys}>
                  <DropdownItem
                    key="charge-online"
                    onPress={() => {
                      callFn(ActionType.CHARGE);
                    }}
                  >
                    在线充值
                  </DropdownItem>
                  <DropdownItem
                    key="change-access"
                    onPress={() => {
                      callFn(ActionType.INFO_EDIT);
                    }}
                  >
                    更改权限/信息
                  </DropdownItem>
                  <DropdownItem
                    key="change-pass"
                    onPress={() => {
                      callFn(ActionType.PASS_CHANGE);
                    }}
                  >
                    修改密码
                  </DropdownItem>
                  <DropdownItem color="danger" key="delete">
                    删除账号
                  </DropdownItem>
                </DropdownMenu>
              </Dropdown>
            </div>
          );
        },
      },
    ];
  }, [accountRoleMap]);

  const [data, setData] = useState<WdAccountInfoSchema[]>(dataSource ?? []);

  useEffect(() => {
    setData(dataSource ?? []);
  }, [dataSource]);

  const table = useReactTable<WdAccountInfoSchema>({
    data,
    columns,
    state: {
      columnFilters,
    },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const isClient = useIsClient();

  const topContent = () => {
    return (
      <div className="flex items-end justify-between gap-3">
        <Input
          isClearable
          className="w-full sm:max-w-[44%]"
          placeholder="输入账号查找"
          startContent={
            <Icon
              icon="lucide:search"
              className="text-default-300"
              width={18}
            />
          }
          value={
            columnFilters.find((column) => column.id === 'realAccount')
              ?.value as string
          }
          onClear={() => {
            setColumnFilters((prev) =>
              prev.filter((column) => column.id !== 'realAccount'),
            );
          }}
          onValueChange={(value) =>
            setColumnFilters(
              produce((draft) => {
                const tar = draft.find((column) => column.id === 'realAccount');
                if (tar) {
                  tar.value = value;
                } else {
                  draft.push({
                    id: 'realAccount',
                    value,
                  });
                }
              }),
            )
          }
        />
        <div className="flex gap-3">
          <Button
            isLoading={isLoading && isClient}
            onPress={() => {
              setColumnFilters([]);
              table.setPageIndex(0);
              onRefresh?.();
            }}
            isIconOnly
          >
            <Icon icon="material-symbols:refresh" width={18} />
          </Button>
          <Button color="primary" onPress={onRegOpen}>
            新账号
          </Button>
        </div>
      </div>
    );
  };

  const bottomContent = () => {
    const rowsLength = table.getPrePaginationRowModel().rows.length;

    if (rowsLength === 0 || !isClient) {
      return null;
    }

    return (
      <div className="flex items-center justify-between px-2 py-2">
        <div className="w-[30%] text-small text-default-400">
          共 {table.getPrePaginationRowModel().rows.length} 个账号
        </div>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={table.getState().pagination.pageIndex + 1}
          total={table.getPageCount()}
          onChange={(page) => table.setPageIndex(page - 1)}
        />
        <div className="hidden w-[30%] justify-end gap-2 sm:flex">
          <label className="flex items-center text-small text-default-400">
            每页条目:
            <select
              value={table.getState().pagination.pageSize.toString()}
              className="bg-transparent text-small text-default-400 outline-none"
              onChange={(e) => {
                table.setPageIndex(0);
                table.setPageSize(Number(e.target.value));
              }}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="15">15</option>
            </select>
          </label>
        </div>
      </div>
    );
  };

  const renderRows = () => {
    if (!isClient) {
      return [];
    }

    return table.getRowModel().rows.map((row) => (
      <TableRow key={row.id}>
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  return (
    <>
      <Table
        aria-label="账号列表"
        topContent={topContent()}
        classNames={{
          base: 'h-[calc(100vh-100px)]',
          // table: 'min-h-[calc(100vh-150px)]',
        }}
        topContentPlacement="outside"
        bottomContent={bottomContent()}
        bottomContentPlacement="outside"
      >
        <TableHeader>
          {table.getHeaderGroups()[0].headers.map((header) => (
            <TableColumn key={header.id}>
              <div
                {...{
                  className: header.column.getCanSort()
                    ? 'cursor-pointer select-none flex gap-1'
                    : '',
                  onClick: header.column.getToggleSortingHandler(),
                }}
              >
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
                {{
                  asc: <Icon icon="ri:arrow-up-s-line" width={16} />,
                  desc: <Icon icon="ri:arrow-down-s-line" width={16} />,
                }[header.column.getIsSorted() as string] ?? null}
              </div>
            </TableColumn>
          ))}
        </TableHeader>

        <TableBody
          isLoading={isLoading && isClient}
          loadingContent={<Spinner label="加载中..." />}
          emptyContent={
            <div className="flex justify-center text-foreground-500">
              <EmptyIcon size={48} />
            </div>
          }
        >
          {renderRows()}
        </TableBody>
      </Table>
      <WdAccountRegModal
        isOpen={isRegOpen}
        onClose={onRegClose}
        onSuccess={() => {
          onRefresh?.();
        }}
      />

      <WdAccountChargeOnlineModal
        payload={
          actionPayload?.type === ActionType.CHARGE
            ? actionPayload.payload
            : undefined
        }
        onClose={() => setActionPayload(undefined)}
      />

      <WdAdbAccountInfoEditModal
        payload={
          actionPayload?.type === ActionType.INFO_EDIT
            ? actionPayload.payload
            : undefined
        }
        onClose={() => setActionPayload(undefined)}
        onSuccess={() => {
          onRefresh?.();
        }}
      />

      <WdAccountPassChangeModal
        payload={
          actionPayload?.type === ActionType.PASS_CHANGE
            ? actionPayload.payload
            : undefined
        }
        onClose={() => setActionPayload(undefined)}
        onSuccess={() => {
          onRefresh?.();
        }}
      />
    </>
  );
};

export const Route = createLazyFileRoute('/dashboard/account/')({
  component: RouteComponent,
});

function RouteComponent() {
  const allAccountQuery = trpc.account.all.useQuery(
    undefined,
    allRolesQueryOptions,
  );
  const allRolesQuery = trpc.roles.allRoles.useQuery(
    undefined,
    allRolesQueryOptions,
  );

  return (
    <div className="flex flex-col gap-4">
      <AccountTable
        dataSource={allAccountQuery.data}
        roleDataSource={allRolesQuery.data?.roleList}
        isLoading={
          allAccountQuery.isFetching ||
          allAccountQuery.isLoading ||
          allAccountQuery.isPending ||
          allRolesQuery.isFetching ||
          allRolesQuery.isLoading ||
          allRolesQuery.isPending
        }
        onRefresh={() => {
          void allAccountQuery.refetch();
          void allRolesQuery.refetch();
        }}
      />
    </div>
  );
}
