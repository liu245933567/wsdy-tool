import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/role/$gid/pet/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/pet/"!</div>
}
