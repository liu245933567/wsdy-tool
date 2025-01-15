import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/dashboard/rank/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/rank/"!</div>
}
