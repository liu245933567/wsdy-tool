import type { Selection } from '@heroui/react';
import type { ColumnDef } from '@tanstack/react-table';
import type { MailInfoReqSchema, MailInfoResItemSchema } from '@wdt/schema';
import { useMemo, useState } from 'react';
import { EmptyIcon } from '@/components';
import { trpc } from '@/trpc';
import { cn } from '@/utils';
import {
  Autocomplete,
  AutocompleteItem,
  Button,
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
} from '@heroui/react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useDebounce } from 'ahooks';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { toast } from 'react-toastify';
import { useIsClient } from 'usehooks-ts';

interface ColumnMeta {
  width?: string;
  className?: string;
}

/**
 * 邮件列表
 * @returns
 */
export const MailTable = () => {
  const [queryParams, setQueryParams] = useState<MailInfoReqSchema>({
    pageSize: 20,
    page: 1,
  });

  const allRolesQuery = trpc.roles.allRoles.useQuery();

  const debouncedValue = useDebounce(queryParams, { wait: 500 });

  const { data, isLoading, refetch } =
    trpc.role.mail.list.useQuery(debouncedValue);

  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));

  const isClient = useIsClient();

  const dataSource = useMemo(() => {
    return data?.data ?? [];
  }, [data]);

  const roleInfo = useMemo<Record<string, string>>(() => {
    if (!allRolesQuery.data) {
      return {};
    }
    return allRolesQuery.data.roleList.reduce(
      (pre, cur) => {
        pre[cur.gid] = cur.roleName;
        return pre;
      },
      {} as Record<string, string>,
    );
  }, [allRolesQuery.data]);

  const columns = useMemo<ColumnDef<MailInfoResItemSchema>[]>(() => {
    return [
      {
        header: '角色',
        accessorKey: 'gid',
        meta: {
          width: '120px',
        },
        cell(props) {
          const { gid } = props.row.original;
          return <span>{roleInfo[gid] || gid}</span>;
        },
      },
      {
        header: '状态',
        accessorKey: 'status',
        meta: {
          width: '60px',
        },
        cell(props) {
          const { status } = props.row.original;
          return <span>{status}</span>;
        },
      },
      {
        header: '创建时间',
        accessorKey: 'createTime',
        meta: {
          width: '150px',
        },
        cell(props) {
          const { createTime } = props.row.original;
          return (
            <span>{dayjs.unix(createTime).format('YYYY-MM-DD HH:mm')}</span>
          );
        },
      },
      {
        header: '标题',
        accessorKey: 'title',
        meta: {
          className: 'truncate whitespace-nowrap',
        },
        cell(props) {
          const { title } = props.row.original;
          return (
            <Tooltip content={<div className="max-w-80">{title}</div>}>
              <span>{title}</span>
            </Tooltip>
          );
        },
      },
      {
        header: '附件',
        accessorKey: 'attachment',
        meta: {
          width: '300px',
          className: 'truncate whitespace-nowrap',
        },
        cell(props) {
          const { attachment } = props.row.original;
          return (
            <Tooltip content={<div className="max-w-80">{attachment}</div>}>
              <span>{attachment}</span>
            </Tooltip>
          );
        },
      },
    ];
  }, [roleInfo]);

  const table = useReactTable<MailInfoResItemSchema>({
    data: dataSource,
    columns: columns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
  });

  const currentSelectedKeys = useMemo(() => {
    if (selectedKeys === 'all') {
      return table.getRowModel().rows.map((row) => row.id);
    }

    return Array.from(selectedKeys) as string[];
  }, [selectedKeys, table]);

  const { mutate: deleteMail, isPending: isDeleting } =
    trpc.role.mail.delete.useMutation({
      onSuccess: () => {
        toast.success('删除成功');
        setSelectedKeys(new Set([]));
        void refetch();
      },
      onError: (error) => {
        toast.error(error.message || '删除失败');
      },
    });

  const topContent = () => {
    return (
      <div>
        <div className="flex gap-2">
          <Autocomplete
            size="sm"
            isVirtualized
            className="max-w-44"
            placeholder="选择角色"
            onSelectionChange={(val) => {
              setQueryParams(
                produce((draft) => {
                  draft.gid = val ? (val as string) : undefined;
                }),
              );
            }}
            defaultItems={allRolesQuery.data?.roleList ?? []}
          >
            {(item) => (
              <AutocompleteItem key={item.gid}>
                {item.roleName}
              </AutocompleteItem>
            )}
          </Autocomplete>
          <Input
            size="sm"
            placeholder="输入标题或内容"
            onValueChange={(val) => {
              setQueryParams(
                produce((draft) => {
                  draft.page = 1;
                  draft.title = val;
                }),
              );
            }}
          />
        </div>
        <div
          className={cn(
            currentSelectedKeys.length > 0 ? 'flex' : 'hidden',
            'mt-4 items-center justify-between',
          )}
        >
          <div className="text-small text-default-400">
            当前选中 {currentSelectedKeys.length} 条
          </div>
          <div>
            <Button
              color="danger"
              size="sm"
              isLoading={isDeleting}
              onPress={() => {
                deleteMail({ ids: currentSelectedKeys });
              }}
            >
              删除
            </Button>
          </div>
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
          <TableCell
            key={cell.id}
            style={{
              width: (cell.column.columnDef.meta as ColumnMeta)?.width,
            }}
            className={(cell.column.columnDef.meta as ColumnMeta)?.className}
          >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    ));
  };

  const bottomContent = () => {
    const rowsLength = data?.total ?? 0;

    const total = Math.ceil(rowsLength / queryParams.pageSize);

    if (rowsLength === 0 || !isClient) {
      return null;
    }

    return (
      <div className="flex items-center justify-between px-2 py-2">
        <div className="w-[30%] text-small text-default-400">
          共 {rowsLength} 个账号
        </div>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={queryParams.page}
          total={total}
          onChange={(page) => {
            setQueryParams(
              produce((draft) => {
                draft.page = page;
              }),
            );
          }}
        />
        <div className="hidden w-[30%] justify-end gap-2 sm:flex">
          <label className="flex items-center text-small text-default-400">
            每页条目:
            <select
              value={queryParams.pageSize}
              className="bg-transparent text-small text-default-400 outline-none"
              onChange={(e) => {
                setQueryParams(
                  produce((draft) => {
                    draft.pageSize = Number(e.target.value);
                    draft.page = 1;
                  }),
                );
              }}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="30">30</option>
            </select>
          </label>
        </div>
      </div>
    );
  };

  return (
    <Table
      aria-label="邮件列表"
      classNames={{
        base: 'max-h-[calc(100vh-100px)]',
        table: 'table-fixed min-h-[calc(100vh-200px)]',
      }}
      isHeaderSticky
      topContent={topContent()}
      topContentPlacement="outside"
      bottomContent={bottomContent()}
      bottomContentPlacement="outside"
      selectionMode="multiple"
      selectedKeys={selectedKeys}
      onSelectionChange={setSelectedKeys}
    >
      <TableHeader>
        {table.getHeaderGroups()[0].headers.map((header) => (
          <TableColumn
            key={header.id}
            style={{
              width: (header.column.columnDef.meta as ColumnMeta)?.width,
            }}
          >
            <div>
              {flexRender(header.column.columnDef.header, header.getContext())}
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
  );
};
