import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/dashboard/dummy/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/dummy/"!</div>
}
