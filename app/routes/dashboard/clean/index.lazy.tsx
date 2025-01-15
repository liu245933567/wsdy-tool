import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/dashboard/clean/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/clean/"!</div>
}
