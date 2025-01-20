import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/dashboard/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="text-2xl font-bold">以一灯传诸灯，终至万灯皆明。</div>
    </div>
  );
}
