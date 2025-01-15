import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/dashboard/chat/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/chat/"!</div>
}
