import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/role/$gid/taiyin/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/taiyin/"!</div>
}
