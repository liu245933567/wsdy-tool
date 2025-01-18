"use client";

import { useMemo } from "react";
import { MISSION_JUMP } from "@/config";
import { trpc } from "@/trpc";
import { cn } from "@/utils";
import {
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
  needConfirm: boolean;
  nextState: string;
}

const MissionButton = ({
  gid,
  mission,
  onSuccess,
}: {
  mission: MissionItem;
  gid: string;
  onSuccess?: () => void;
}) => {
  const { mutate, isPending } = trpc.role.mission.jump.useMutation({
    onSuccess: () => {
      onSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Button
      isDisabled={mission.needConfirm}
      color="primary"
      size="sm"
      variant="light"
      isLoading={isPending}
      onPress={() => {
        mutate({ gid, titleId: mission.titleId, state: mission.nextState });
      }}
    >
      {mission.needConfirm ? "需要在在游戏中确认完成" : "跳过"}
    </Button>
  );
};

export const CharMissionCrad = ({ gid }: { gid: string }) => {
  const roleInfoQuery = trpc.role.info.useQuery({ gid });

  const missions = useMemo(() => {
    if (!roleInfoQuery.data?.missions) {
      return [];
    }

    const missionArr: {
      titleId: string;
      needConfirm: boolean;
      nextState: string;
    }[] = [];

    roleInfoQuery.data.missions
      .sort((a, b) => {
        return b.titleId.localeCompare(a.titleId);
      })
      .forEach(({ titleId, state }) => {
        const tar = MISSION_JUMP[titleId];

        if (!tar) {
          return;
        }
        if (typeof tar === "string") {
          missionArr.push({
            titleId,
            needConfirm: state === tar,
            nextState: tar,
          });
          return;
        }

        const currentIyem = {
          titleId,
          needConfirm: false,
          nextState: "",
        };

        const arr = Object.entries(tar)
          .map(([key, value]) => ({ state: Number(key), desc: value }))
          .sort((a, b) => {
            return a.state - b.state;
          });

        const stateNum = Number(state);

        for (const current of arr) {
          if (current.state === stateNum) {
            currentIyem.needConfirm = true;
            break;
          }

          if (stateNum < current.state) {
            currentIyem.nextState = current.state.toString();
            break;
          }
        }

        if (
          currentIyem.needConfirm ||
          // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
          (!currentIyem.needConfirm && currentIyem.nextState !== "")
        ) {
          missionArr.push(currentIyem);
        }
      });

    return missionArr;
  }, [roleInfoQuery.data]);

  if (roleInfoQuery.isLoading) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  const renderContent = () => {
    if (missions.length === 0) {
      return <div>暂无任务</div>;
    }

    return (
      <div>
        {missions.map((mission, index) => {
          return (
            <div key={mission.titleId}>
              <div className="flex items-center justify-between">
                <div className="text-sm">{mission.titleId}</div>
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
      </div>
    );
  };

  return (
    <Card className="p-2">
      <CardHeader>当前可跳过任务</CardHeader>
      <CardBody className="flex flex-col gap-2">{renderContent()}</CardBody>
    </Card>
  );
};
