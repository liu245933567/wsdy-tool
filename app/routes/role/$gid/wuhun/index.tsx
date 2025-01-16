import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/role/$gid/wuhun/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/wuhun/"!</div>
}
