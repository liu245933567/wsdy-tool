import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/comment/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/comment/"!</div>
}
