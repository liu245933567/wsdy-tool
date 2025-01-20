import type { PetInfoPayloadSchema } from '@wdt/schema';
import { useEffect } from 'react';
import { trpc, trpcQueryUtils } from '@/trpc';
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  Divider,
  Skeleton,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { useIsClient } from 'usehooks-ts';

const PetItem = ({
  gid,
  info,
  editItem,
  positionId,
  onSuccess,
  onEditChange,
}: {
  gid: string;
  editItem?: PetInfoPayloadSchema;
  info: PetInfoPayloadSchema;
  positionId: number;
  onSuccess: () => void;
  onEditChange: (info: PetInfoPayloadSchema) => void;
}) => {
  const petDeleteMutation = trpc.role.container.petdelete.useMutation({
    onSuccess: () => {
      toast.success('删除成功');
      void trpcQueryUtils.role.container.info.invalidate();
      onSuccess();
    },
    onError: () => {
      toast.error('删除失败');
    },
  });

  const renderText = (label: string, value: string | number | undefined) => {
    return (
      <div>
        <span className="text-default-600">{label}: </span>
        <span>{value ?? '--'}</span>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="flex justify-between pb-0">
        <div className="text-md font-semibold">{info.species}</div>
        <div className="flex gap-1">
          <Button
            size="sm"
            isIconOnly
            variant="light"
            onPress={() => {
              onEditChange(info);
            }}
          >
            <Icon icon="material-symbols:edit" width={20} />
          </Button>
          <Button
            size="sm"
            isLoading={petDeleteMutation.isPending}
            color="danger"
            isIconOnly
            isDisabled={editItem?.positionId === positionId}
            variant="light"
            onPress={() => {
              petDeleteMutation.mutate({ gid, positionId });
            }}
          >
            <Icon icon="material-symbols:delete" width={20} />
          </Button>
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-2 pt-0 text-tiny">
        <div className="flex flex-wrap gap-2">
          {renderText('等级', info.level)}
          <Divider orientation="vertical" />
          {renderText('武学', info.wuxue)}
        </div>
        <div className="flex flex-wrap gap-2">
          {info.dianhuaed && (
            <Chip color="default" size="sm">
              点化
            </Chip>
          )}
          {info.yvhuaed && (
            <Chip color="secondary" size="sm">
              羽化
            </Chip>
          )}
          {info.feishenged && (
            <Chip color="primary" size="sm">
              飞升
            </Chip>
          )}
        </div>
      </CardBody>
    </Card>
  );
};

export const ContainerPetList = ({
  gid,
  editItem,
  onDataChange,
  onEditChange,
}: {
  gid: string;
  editItem?: PetInfoPayloadSchema;
  onDataChange?: () => void;
  onEditChange: (info: PetInfoPayloadSchema | undefined) => void;
}) => {
  const containerInfoQuery = trpc.role.container.info.useQuery({
    gid,
  });

  useEffect(() => {
    onEditChange(undefined);
    onDataChange?.();
  }, [containerInfoQuery.data, onDataChange, onEditChange]);

  const isClient = useIsClient();

  if (containerInfoQuery.isFetching || !isClient) {
    return <Skeleton className="h-16 w-full rounded-lg" />;
  }

  if (containerInfoQuery.error) {
    return (
      <div className="overflow-hidden">
        <div>获取宠物列表失败</div>
        <div className="max-h-[calc(100vh-130px)] overflow-y-auto break-all">
          {containerInfoQuery.error.message}
        </div>
      </div>
    );
  }

  if (
    !containerInfoQuery.data?.pets ||
    containerInfoQuery.data.pets.length === 0
  ) {
    return <div className="text-center">没有宠物~</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {containerInfoQuery.data.pets.map((pet) => (
        <PetItem
          key={pet.positionId}
          info={pet}
          onSuccess={containerInfoQuery.refetch}
          editItem={editItem}
          gid={gid}
          positionId={pet.positionId as unknown as number}
          onEditChange={onEditChange}
        />
      ))}
    </div>
  );
};
