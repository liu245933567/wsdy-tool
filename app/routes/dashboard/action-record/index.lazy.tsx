import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/dashboard/action-record/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/action-record/"!</div>
}
