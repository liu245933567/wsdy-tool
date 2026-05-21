import { CommingSoon } from "@/components";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/etc/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <CommingSoon />
    </div>
  );
}
