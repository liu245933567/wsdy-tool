import type { ButtonProps } from "@nextui-org/react";
import { useMemo } from "react";
import { EmptyIcon } from "@/components";
import { DAILY_MISSION_TITLE_ID } from "@/config";
import { trpc } from "@/trpc";
import { cn } from "@/utils";
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Skeleton,
} from "@nextui-org/react";
import { toast } from "react-toastify";

interface MissionItem {
  titleId: string;
  value: number;
}

const MissionButton = (
  props: ButtonProps & {
    mission: MissionItem;
    gid: string;
    onSuccess?: () => void;
  },
) => {
  const {
    gid,
    mission,
    className,
    onSuccess,
    children = "重置",
    ...rest
  } = props;

  const { mutate, isPending } = trpc.role.dailymission.reset.useMutation({
    onSuccess: () => {
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Button
      color="primary"
      size="sm"
      variant="light"
      isLoading={isPending}
      onPress={() => {
        mutate({
          gid,
          titleId: mission.titleId,
        });
      }}
      className={className}
      {...rest}
    >
      {children}
    </Button>
  );
};

/**
 * 日常任务完成
 * @param param0
 * @returns
 */
export const DailyMissionCard = ({ gid }: { gid: string }) => {
  const roleInfoQuery = trpc.role.info.useQuery({
    gid,
  });

  const missions = useMemo(() => {
    if (!roleInfoQuery.data?.dailyMission) {
      return [];
    }

    return Object.entries(roleInfoQuery.data.dailyMission)
      .map(([key, value]) => ({
        titleId: key,
        value,
      }))
      .filter((i) => i.value !== 0);
  }, [roleInfoQuery.data]);

  if (roleInfoQuery.isFetching) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  const renderContent = () => {
    if (missions.length === 0) {
      return (
        <div className="mx-auto flex flex-col items-center gap-2 py-8">
          <EmptyIcon size={48} />
          <div className="text-sm text-default-600">暂无可重置日常</div>
        </div>
      );
    }

    return (
      <div>
        <div className="mb-4">
          <Alert
            color="danger"
            title="该功能为实验性功能，请先不要使用~"
          ></Alert>
        </div>

        {missions.map((mission, index) => {
          return (
            <div key={mission.titleId}>
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  {DAILY_MISSION_TITLE_ID[mission.titleId] || mission.titleId}
                </div>
                <MissionButton
                  gid={gid}
                  mission={mission}
                  onSuccess={() => {
                    void roleInfoQuery.refetch();
                  }}
                />
              </div>
              <Divider
                className={cn("my-2", {
                  hidden: index === missions.length - 1,
                })}
              />
            </div>
          );
        })}
        <MissionButton
          gid={gid}
          mission={{ titleId: "*", value: 1 }}
          onSuccess={() => {
            void roleInfoQuery.refetch();
          }}
          color="primary"
          variant="flat"
          className="mt-2 w-full"
        >
          重置全部
        </MissionButton>
      </div>
    );
  };

  return (
    <Card className="p-2">
      <CardHeader className={cn({ hidden: missions.length === 0 })}>
        当前可重置日常
      </CardHeader>
      <CardBody className="flex flex-col gap-2">{renderContent()}</CardBody>
    </Card>
  );
};
