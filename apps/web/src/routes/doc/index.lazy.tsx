import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/doc/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/doc/"!</div>
}
