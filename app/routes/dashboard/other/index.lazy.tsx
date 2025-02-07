import { CharRank } from '@/biz-component/char-rank';
import { ClearOnlineData, Servertime } from '@/biz-component/server-time';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/dashboard/other/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <CharRank />
      <Servertime />
      <ClearOnlineData />
    </div>
  );
}
