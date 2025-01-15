import { createLazyFileRoute, Link } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/dashboard/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <div>
        <Link to="/dashboard/roles">roles</Link>
      </div>
    </div>
  );
}
