import type { RoleInfoSimpleSchema } from '@wdt/schema';
import { useCallback, useMemo, useState } from 'react';
import { CHAT_CHANNEL } from '@/config';
import { allRolesQueryOptions } from '@/config/query';
import { trpc } from '@/trpc';
import {
  Card,
  CardBody,
  Chip,
  Input,
  Pagination,
  Select,
  SelectItem,
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { createLazyFileRoute, Link } from '@tanstack/react-router';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { debounce } from 'lodash-es';

export const Route = createLazyFileRoute('/dashboard/chat/')({
  component: RouteComponent,
});

const LinkName = ({
  gid,
  role,
}: {
  gid: string;
  role: RoleInfoSimpleSchema | undefined;
}) => {
  return (
    <Link
      className="font-semibold text-default-foreground"
      to="/role/$gid/chat"
      params={{ gid }}
    >
      {role?.roleName ?? '未知'}
    </Link>
  );
};

function RouteComponent() {
  const [searchParams, setsearchParams] = useState({
    page: 1,
    pageSize: 300,
    message: '',
    channel: 0,
  });

  const chatlogQuery = trpc.other.chatlog.useQuery(searchParams);

  const allRolesQuery = trpc.roles.allRoles.useQuery(
    undefined,
    allRolesQueryOptions,
  );

  const roleMap = useMemo(() => {
    const map = new Map<string, RoleInfoSimpleSchema>();

    allRolesQuery.data?.roleList.forEach((item) => {
      map.set(item.gid, item);
    });

    return map;
  }, [allRolesQuery.data]);

  const totalPage = Math.ceil(
    (chatlogQuery.data?.total ?? 0) / searchParams.pageSize,
  );

  const debouncedChangeHandler = useCallback(
    debounce((value: string) => {
      setsearchParams(
        produce((darft) => {
          darft.message = value;
        }),
      );
    }, 1000),
    [],
  );

  const renderPageAction = () => {
    if (!chatlogQuery.data) {
      return null;
    }
    return (
      <Pagination
        size="sm"
        isCompact
        showControls
        total={totalPage}
        page={searchParams.page}
        onChange={(page) => {
          setsearchParams(
            produce((darft) => {
              darft.page = page;
            }),
          );
        }}
      />
    );
  };

  const renderContent = () => {
    if (chatlogQuery.isFetching) {
      return <Spinner />;
    }

    return (
      <div className="columns-2 gap-4 sm:columns-3 md:columns-4 lg:columns-5">
        {chatlogQuery.data?.data.map((item) => {
          const chanelInfo = CHAT_CHANNEL[item.channel ?? 0];

          return (
            <Card className="mb-4 break-inside-avoid" key={item.id}>
              <CardBody className="p-2">
                <div className="flex items-center justify-between">
                  <Chip size="sm">{chanelInfo?.name || item.channel}</Chip>
                  <div className="text-tiny text-default-400">
                    {dayjs(item.updateTime).format('YY-MM-DD HH:mm:ss')}
                  </div>
                </div>
                <div className="mt-2 text-small">
                  <LinkName gid={item.gid} role={roleMap.get(item.gid)} />
                  {item.recvGid && (
                    <>
                      {' '}对 {' '}
                      <LinkName
                        gid={item.recvGid}
                        role={roleMap.get(item.recvGid)}
                      />
                    </>
                  )}
                  {' '}说:&nbsp;
                  <span className="text-default-600">{item.message}</span>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="flex gap-4">
          <Select
            className="w-32"
            size="sm"
            selectedKeys={[searchParams.channel.toString()]}
            onSelectionChange={(value) => {
              const val = [...value];

              setsearchParams(
                produce((darft) => {
                  darft.channel = Number(val[0]);
                  darft.page = 1;
                }),
              );
            }}
          >
            {Object.entries({
              0: {
                name: '全部',
                color: 'default',
              },
              ...CHAT_CHANNEL,
            }).map(([id, info]) => (
              <SelectItem key={id}>{info.name}</SelectItem>
            ))}
          </Select>
          <Select
            className="w-32"
            size="sm"
            selectedKeys={[searchParams.pageSize.toString()]}
            onSelectionChange={(value) => {
              const val = [...value];

              setsearchParams(
                produce((darft) => {
                  darft.pageSize = Number(val[0]);
                  darft.page = 1;
                }),
              );
            }}
          >
            <SelectItem key={100}>每页100条</SelectItem>
            <SelectItem key={200}>每页200条</SelectItem>
            <SelectItem key={300}>每页300条</SelectItem>
            <SelectItem key={400}>每页400条</SelectItem>
          </Select>
          <Input
            placeholder="关键字查询"
            size="sm"
            className="w-32"
            endContent={<Icon icon="ion:search-outline" width={18} />}
            onValueChange={(val) => {
              debouncedChangeHandler(val);
            }}
          />
        </div>
        {renderPageAction()}
      </div>

      <div className="flex-grow overflow-y-auto">{renderContent()}</div>
    </div>
  );
}
