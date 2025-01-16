import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/role/$gid/chat/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/chat/"!</div>
}
