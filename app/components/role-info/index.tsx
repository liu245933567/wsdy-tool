import { AVATAR_ENUM } from "@/config";
import { RoleInfoSimpleSchema } from "@wdt/schema";
import { Chip, Skeleton, User } from "@nextui-org/react";
import { pointsToYearsDaysPoints } from "@/utils";

export const RoleInfo = ({ data }: { data: RoleInfoSimpleSchema }) => {
  return (
    <div className="flex w-full justify-between gap-2">
      <User
        avatarProps={{
          size: "md",
          radius: "sm",
          src: AVATAR_ENUM[`${data.clazz}_${data.gender}`],
        }}
        description={`@${data.account?.replace("110001", "")}`}
        name={data.roleName}
      />
      <div className="flex flex-col items-end">
        <span className="text-xs leading-4 text-default-500">
          {/* {CLAZZ[data.clazz]}{GENDER[data.gender]} -  */}
          {pointsToYearsDaysPoints(data.ability)}
        </span>
        <div>
          <span className="text-xs font-semibold text-default-500">
            Lv.{data.level}
          </span>
          <Chip
            color={data.status === 1 ? "primary" : "danger"}
            size="sm"
            variant="dot"
            className="h-4 border-none p-0"
          >
            {data.status === 1 ? "在线" : "离线"}
          </Chip>
        </div>
      </div>
    </div>
  );
};

export const RoleInfoSkeleton = () => {
  return (
    <div className="flex w-full max-w-[300px] items-center gap-3">
      <div>
        <Skeleton className="flex h-10 w-12 rounded-lg" />
      </div>
      <div className="flex w-full flex-col gap-2">
        <Skeleton className="h-3 w-3/5 rounded-lg" />
        <Skeleton className="h-3 w-4/5 rounded-lg" />
      </div>
    </div>
  );
};
