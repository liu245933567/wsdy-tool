import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/dashboard/dummy/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="text-2xl font-bold">微笑拈花，佛说两般世界；</div>
      <div className="text-2xl font-bold">拨观照影，我怀一片冰心。</div>
    </div>
  );
}
