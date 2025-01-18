import { DailyMissionCard } from "@/biz-component/role-info/daily-mission";
import { InfoCrad } from "@/biz-component/role-info/info-card";
import { CharMissionCrad } from "@/biz-component/role-info/mission-card";
import { Alert, Button } from "@nextui-org/react";
import { createLazyFileRoute, Link } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/role/$gid/")({
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div className="flex flex-col gap-4">
        <Alert description="在您对玩家数据进行操作之前，请确认该玩家已下线; 当您对 content 不熟悉时，不要轻易通过编辑器对其进行修改，一旦格式错误将会导致角色无法正常读取; ">
          {/* <Link to="/role/$gid/info-content" params={{ gid: params.gid }}>
           
          </Link> */}
          <Button
            size="sm"
            as={Link}
            to="/role/$gid/info-content"
            className="mt-2 w-full"
            variant="bordered"
          >
            进入 Content 编辑
          </Button>
        </Alert>
        <InfoCrad gid={params.gid} />
      </div>
      <div className="flex flex-col gap-4">
        <CharMissionCrad gid={params.gid} />
      </div>
      <div>
        <DailyMissionCard gid={params.gid} />
      </div>
    </div>
  );
}
