import { EmptyText } from '@/components/empty-text';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/dashboard/')({
  component: RouteComponent,
});

function RouteComponent() {
  return <EmptyText />;
}
