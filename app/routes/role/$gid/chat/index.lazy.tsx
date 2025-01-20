import { useCallback, useMemo, useState } from 'react';
import { AVATAR_ENUM, CHAT_CHANNEL } from '@/config';
import { allRolesQueryOptions } from '@/config/query';
import { trpc } from '@/trpc';
import { cn } from '@/utils';
import {
  Avatar,
  Input,
  Pagination,
  Select,
  SelectItem,
  Spinner,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import type { ChatInfoSchema, RoleInfoSimpleSchema } from '@wdt/schema';
import dayjs from 'dayjs';
import { produce } from 'immer';
import { debounce } from 'lodash-es';

interface MessagingChatMessageProps {
  info: ChatInfoSchema;
  roleInfo: RoleInfoSimpleSchema | undefined;
  currentGid: string;
}

const MessagingChatMessage = ({
  currentGid,
  info,
  roleInfo,
}: MessagingChatMessageProps) => {
  const avatar = roleInfo
    ? AVATAR_ENUM[`${roleInfo.clazz}_${roleInfo.gender}`]
    : AVATAR_ENUM['1_1'];

  return (
    <div
      className={cn('flex gap-3', {
        'flex-row-reverse': info.gid === currentGid,
      })}
    >
      <div className="relative flex-none">
        <Avatar src={avatar} />
      </div>
      <div className="flex min-w-48 max-w-[70%] flex-col gap-4">
        <div
          className={cn(
            'relative w-full rounded-medium bg-content2 px-4 py-3 text-default-600',
          )}
        >
          <div className="flex items-center justify-between">
            <div className="text-small font-semibold text-default-foreground">
              {roleInfo?.roleName ?? info.gid}
            </div>
            <div className="text-tiny text-default-400">
              {dayjs(info.updateTime).format('MM-DD HH:mm:ss')}
            </div>
          </div>
          <div className="mt-2 text-small text-default-900">
            <div className="overflow-hidden whitespace-normal">
              {info.message}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Route = createLazyFileRoute('/role/$gid/chat/')({
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();

  const [searchParams, setsearchParams] = useState({
    page: 1,
    pageSize: 300,
    message: '',
    channel: 0,
    gid: params.gid,
  });

  const { data, isFetching } = trpc.other.chatlog.useQuery(searchParams);

  const allRolesQuery = trpc.roles.allRoles.useQuery(
    undefined,
    allRolesQueryOptions,
  );

  const totalPage = Math.ceil((data?.total ?? 0) / searchParams.pageSize);

  const roleMap = useMemo(() => {
    const map = new Map<string, RoleInfoSimpleSchema>();

    allRolesQuery.data?.roleList.forEach((item) => {
      map.set(item.gid, item);
    });

    return map;
  }, [allRolesQuery.data]);

  const debouncedChangeHandler = useCallback(
    debounce((value: string) => {
      setsearchParams(
        produce((darft) => {
          darft.message = value;
        }),
      );
    }),
    [],
  );

  const renderPageAction = () => {
    if (!data) {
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
    if (isFetching || !data) {
      return <Spinner />;
    }
    return data.data.map((info) => {
      return (
        <MessagingChatMessage
          key={info.id}
          currentGid={params.gid}
          info={info as unknown as ChatInfoSchema}
          roleInfo={roleMap.get(info.gid)}
        />
      );
    });
  };

  return (
    <div className="">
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
      <div className="flex flex-col gap-6 px-6 py-4">{renderContent()}</div>
    </div>
  );
}
