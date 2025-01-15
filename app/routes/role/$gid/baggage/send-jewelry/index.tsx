import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/role/$gid/baggage/send-jewelry/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/baggage/send-jewelry/"!</div>
}
