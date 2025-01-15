import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/role/$gid/baggage/send-equipment')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/baggage/send-equipment"!</div>
}
