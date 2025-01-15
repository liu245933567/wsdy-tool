import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/role/$gid/child/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/child/"!</div>
}
