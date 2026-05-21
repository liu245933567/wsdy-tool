import { CommingSoon } from '@/components';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/tool/etc-pak')({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <CommingSoon />
    </div>
  );
}
