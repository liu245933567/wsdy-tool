import { WdIcon } from "@/components";
import { User } from "@nextui-org/react";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="relative flex h-screen w-screen">
      {/* Brand Logo */}
      <Link to="/">
        <div className="absolute left-2 top-5 lg:left-5">
          <div className="flex items-center">
            <WdIcon size={22} />
            <p className="font-medium">WDT管理</p>
          </div>
        </div>
      </Link>

      {/* Login Form */}
      <div className="flex w-full items-center justify-center bg-background lg:w-1/2">
        <Outlet />
      </div>

      {/* Right side */}
      <div
        className="relative hidden w-1/2 flex-col-reverse rounded-medium p-10 shadow-small lg:flex"
        style={{
          backgroundImage:
            "url(https://nextuipro.nyc3.cdn.digitaloceanspaces.com/components-images/white-building.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex flex-col items-end gap-4">
          <User
            avatarProps={{
              src: "https://img.oneddd.com/alpha/2024/10/18/67124af06f092.png",
            }}
            classNames={{
              base: "flex flex-row-reverse",
              name: "w-full text-right text-black",
              description: "text-black/80",
            }}
            description="山有扶苏"
            name="宁在直中取，不向曲中求"
          />
          <p className="w-full text-right text-2xl text-black/60">
            <span className="font-medium">“</span>
            <span className="italic">
              万钟则不辩礼义而受之，万钟于我何加焉！
            </span>
            <span className="font-medium">”</span>
          </p>
        </div>
      </div>
    </div>
  );
}
