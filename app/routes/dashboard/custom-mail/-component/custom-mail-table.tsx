import type { Selection } from '@heroui/react';
import type { ColumnDef } from '@tanstack/react-table';
import type {
  QueryCustomMailListItemSchema,
  QueryCustomMailSchema,
} from '@wdt/schema';
import { useMemo, useState } from 'react';
import { EmptyIcon } from '@/components';
import { trpc } from '@/trpc';
import { cn } from '@/utils';
import {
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
} from '@heroui/react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { useDebounce } from 'ahooks';
import { produce } from 'immer';
import { toast } from 'react-toastify';

interface ColumnMeta {
  width?: string;
  align?: 'center' | 'end' | 'start';
  className?: string;
}

interface CustomMailTableProps {
  onEdit?: (record: QueryCustomMailListItemSchema) => void;
}

export const CustomMailTable = (props: CustomMailTableProps) => {
  const { onEdit } = props;

  const [queryParams, setQueryParams] = useState<QueryCustomMailSchema>({
    pageSize: 20,
    page: 1,
  });

  const debouncedValue = useDebounce(queryParams, { wait: 500 });

  const { data, isLoading, refetch } =
    trpc.data.customMail.list.useQuery(debouncedValue);

  const { mutate: deleteMail, isPending: isDeleting } =
    trpc.data.customMail.delete.useMutation({
      onSuccess: () => {
        toast.success('删除成功');
        setSelectedKeys(new Set([]));
        void refetch();
      },
    });

  const dataSource = useMemo(() => {
    return data?.data ?? [];
  }, [data]);

  const columns = useMemo<ColumnDef<QueryCustomMailListItemSchema>[]>(() => {
    return [
      {
        header: '定制编号',
        accessorKey: 'id',
        meta: {
          width: '150px',
        },
      },
      {
        header: '邮件标题',
        accessorKey: 'mailTitle',
      },
      {
        header: '邮件内容',
        accessorKey: 'mailContent',
      },
      {
        header: '邮件备注',
        accessorKey: 'mailMemo',
      },
      {
        header: '属性备注',
        accessorKey: 'memo',
      },
      {
        header: '操作',
        meta: {
          width: '100px',
          align: 'center',
        },
        cell: (props) => {
          return (
            <Button
              size="sm"
              color="primary"
              variant="light"
              onPress={() => {
                onEdit?.(props.row.original);
              }}
            >
              编辑
            </Button>
          );
        },
      },
    ];
  }, [onEdit]);

  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));

  const table = useReactTable<QueryCustomMailListItemSchema>({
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

  const topContent = () => {
    return (
      <div>
        <div className="flex gap-2">
          <Input
            size="sm"
            placeholder="输入查询内容"
            onValueChange={(val) => {
              setQueryParams(
                produce((draft) => {
                  draft.page = 1;
                  draft.searchText = val;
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
    return table.getRowModel().rows.map((row) => (
      <TableRow key={row.id}>
        {row.getVisibleCells().map((cell) => (
          <TableCell
            key={cell.id}
            width={(cell.column.columnDef.meta as ColumnMeta)?.width}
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

    if (rowsLength === 0) {
      return null;
    }

    return (
      <div className="flex items-center justify-between px-2 py-2">
        <div className="w-[30%] text-small text-default-400">
          共 {rowsLength} 个配置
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
      aria-label="自定义邮件列表"
      classNames={{
        base: 'max-h-[calc(100vh-100px)]',
        table: 'min-h-[calc(100vh-200px)]',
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
            align={(header.column.columnDef.meta as ColumnMeta)?.align}
          >
            <div>
              {flexRender(header.column.columnDef.header, header.getContext())}
            </div>
          </TableColumn>
        ))}
      </TableHeader>

      <TableBody
        isLoading={isLoading}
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
