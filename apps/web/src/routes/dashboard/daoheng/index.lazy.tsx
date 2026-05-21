import { GlobalMailPage } from '@/biz-component/balance-data/daoheng';
import { TyWuxuePage } from '@/biz-component/balance-data/wuxue';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/dashboard/daoheng/')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <TyWuxuePage />
      </div>

      <div>
        <GlobalMailPage />
      </div>
    </div>
  );
}
