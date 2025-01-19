import { useState } from 'react';
import {
  CHAR_RANK_LIST,
  CLEAN_ALL,
  EQU_RANK_LIST,
  LOG_TABLE_LIST,
  PET_RANK_LIST,
} from '@/config';
import { trpc } from '@/trpc';
import type {
  ButtonProps} from '@heroui/react';
import {
  Button,
  Card,
  CardBody,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { useQueryClient } from '@tanstack/react-query';
import { createLazyFileRoute } from '@tanstack/react-router';
import type { TableCleanParamSchema } from '@wdt/schema';
import pLimit from 'p-limit';
import { toast } from 'react-toastify';

interface CleanTaleCardProps {
  icon: string;
  buttonProps: ButtonProps;
  cleanList: TableCleanParamSchema[];
  iconClassName?: string;
  onSuccess?: () => void;
}

const CleanTaleCard = ({
  icon,
  buttonProps,
  cleanList,
  onSuccess,
}: CleanTaleCardProps) => {
  const [isPending, setIsPending] = useState(false);

  const cleanTableMutation = trpc.data.cleantable.useMutation();

  const mutationFn = async () => {
    if (!cleanList.length) {
      return;
    }
    setIsPending(true);
    const errorList: {
      path: string;
      message: string;
    }[] = [];

    const limit = pLimit(10);

    const list = cleanList.map((item) => {
      return limit(async () => {
        try {
          await cleanTableMutation.mutateAsync({
            databaseTag: item.databaseTag,
            tableName: item.tableName,
          });
        } catch (error) {
          errorList.push({
            path: `${item.databaseTag} ${item.tableName}`,
            message: (error as Error).message || '清理失败',
          });
        }
      });
    });

    await Promise.all(list);

    if (errorList.length) {
      toast.error(JSON.stringify(errorList));
    } else {
      toast.success('清理完成~');
    }

    onSuccess?.();

    setIsPending(false);
  };

  const { children, ...rest } = buttonProps;

  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card>
      <CardBody>
        <div className="mb-2 flex h-24 items-center justify-center">
          <Icon icon={icon} width={64} />
        </div>
        <Popover
          backdrop="blur"
          isOpen={isOpen}
          onOpenChange={(open) => setIsOpen(open)}
        >
          <PopoverTrigger>
            <Button color="danger" isLoading={isPending} {...rest}>
              {children}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="px-1 py-2">
              <div className="text-small font-bold">确认清理吗？</div>
              <div className="text-tiny">该操作不可逆，请谨慎操作</div>
              <div className="mt-4 flex justify-end">
                <Button
                  color="primary"
                  size="sm"
                  onPress={() => {
                    setIsOpen(false);
                    void mutationFn();
                  }}
                >
                  确认
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </CardBody>
    </Card>
  );
};

const LogClean = () => {
  return (
    <CleanTaleCard
      icon="octicon:log-16"
      cleanList={LOG_TABLE_LIST}
      buttonProps={{
        children: '清空日志',
      }}
    />
  );
};

const RankItemInfoClean = () => {
  return (
    <CleanTaleCard
      icon="ph:sword-bold"
      cleanList={EQU_RANK_LIST}
      buttonProps={{
        children: '清空装备排行榜',
      }}
    />
  );
};

const RankPetInfoClean = () => {
  return (
    <CleanTaleCard
      icon="material-symbols:pets"
      cleanList={PET_RANK_LIST}
      buttonProps={{
        children: '清空宠物排行榜',
      }}
    />
  );
};

const RankCharInfoClean = () => {
  return (
    <CleanTaleCard
      icon="ic:sharp-people-alt"
      cleanList={CHAR_RANK_LIST}
      buttonProps={{
        children: '清空个人排行榜',
      }}
    />
  );
};

const AllClean = () => {
  const queryClient = useQueryClient();

  return (
    <CleanTaleCard
      icon="maki:danger"
      cleanList={CLEAN_ALL}
      buttonProps={{
        children: '清档',
      }}
      onSuccess={() => {
        void queryClient.invalidateQueries();
      }}
    />
  );
};

export const Route = createLazyFileRoute('/dashboard/clean/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
        <LogClean />
        <RankItemInfoClean />
        <RankPetInfoClean />
        <RankCharInfoClean />
        <AllClean />
      </div>
    </div>
  );
}
