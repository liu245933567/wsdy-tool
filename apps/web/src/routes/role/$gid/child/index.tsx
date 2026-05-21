import { EmptyIcon } from '@/components';
import { SendChild } from '@/components/send-child';
import { CLAZZ, COMPREHENSION, GENDER, PERSONALITY } from '@/config';
import { trpc, trpcQueryUtils } from '@/trpc';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Skeleton,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { createFileRoute } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import { useIsClient } from 'usehooks-ts';

const AttrLable = ({
  title,
  value,
}: {
  title: string;
  value: string | number | undefined;
}) => {
  if (value === undefined) {
    return null;
  }
  return (
    <div className="text-tiny">
      <label className="text-default-500">{title}: </label>
      <span>{value}</span>
    </div>
  );
};

const DeleteButton = ({ childId, gid }: { childId: string; gid: string }) => {
  const { mutate, isPending } = trpc.role.child.delete.useMutation({
    onSuccess: () => {
      void trpcQueryUtils.role.child.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Button
      isIconOnly
      variant="light"
      color="danger"
      isLoading={isPending}
      onPress={() => {
        mutate({ childId, gid });
      }}
    >
      <Icon icon="material-symbols:delete" width={20} />
    </Button>
  );
};

const ChildList = ({ gid }: { gid: string }) => {
  const { data, isFetching, isLoading, error } = trpc.role.child.list.useQuery({
    gid,
  });
  const isClient = useIsClient();

  const renderContent = () => {
    if (isFetching || isLoading || !isClient) {
      return (
        <div className="grid grid-cols-1 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-lg" />
          ))}
        </div>
      );
    }

    if (error) {
      return <div>{error.message || '加载失败'}</div>;
    }

    if (!data?.data || data.data.length === 0) {
      return (
        <div className="mx-auto flex flex-col items-center gap-2 py-8">
          <EmptyIcon size={48} />
          <div className="text-sm text-default-600">暂无数据</div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-4">
        {data?.data?.map((item) => {
          const { info } = item;

          return (
            <Card key={item.id}>
              <CardHeader className="flex justify-between pb-0">
                <div className="flex-grow">
                  <span className="mr-2 font-semibold">
                    {info.childName || '未命名'}
                  </span>
                  <span className="text-tiny text-default-500">
                    {info.childId}
                  </span>
                </div>
                <div>
                  <DeleteButton childId={info.childId} gid={gid} />
                </div>
              </CardHeader>
              <CardBody>
                <div className="flex flex-wrap gap-2">
                  <Chip size="sm">
                    {info.gender ? `${GENDER[info.gender]}孩` : '无性别'}
                  </Chip>
                  <Chip size="sm">{CLAZZ[info.clazz] || '无门派'}</Chip>
                  <Chip size="sm">
                    {info.comprehension
                      ? COMPREHENSION[info.comprehension] || info.comprehension
                      : '无悟性'}
                  </Chip>
                  <Chip size="sm">
                    {info.personality
                      ? PERSONALITY[info.personality] || info.personality
                      : '无性格'}
                  </Chip>
                  <Chip size="sm">
                    {info.ascension === 1 ? '飞升' : '未飞升'}
                  </Chip>
                  <Chip size="sm">
                    {info.toys?.length ? '携带玩具' : '无玩具'}
                  </Chip>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1">
                  <AttrLable title="亲密度" value={item.info.intimacy} />
                  <AttrLable title="道法残卷" value={item.info.daofacanjuan} />
                  <AttrLable title="心法残卷" value={item.info.xinfacanjuan} />
                  <AttrLable title="成长金库" value={item.info.expool} />

                  <AttrLable title="气血成长" value={item.info.lifeShape} />
                  <AttrLable title="法力成长" value={item.info.manaShape} />
                  <AttrLable title="速度成长" value={item.info.speedShape} />
                  <AttrLable title="物攻成长" value={item.info.phyShape} />
                  <AttrLable title="法攻成长" value={item.info.magShape} />
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    );
  };

  return <div>{renderContent()}</div>;
};
export const Route = createFileRoute('/role/$gid/child/')({
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();

  const childAddMutation = trpc.role.child.add.useMutation();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div>
        <ChildList gid={params.gid} />
      </div>
      <div>
        <SendChild
          mutationFn={({ records }) => {
            return childAddMutation.mutateAsync({
              gid: params.gid,
              children: records,
            });
          }}
          onSendSuccess={() => {
            void trpcQueryUtils.role.child.list.invalidate();
          }}
        />
      </div>
    </div>
  );
}
