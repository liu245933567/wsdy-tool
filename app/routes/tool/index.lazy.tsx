import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/tool/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/tool/"!</div>
}
