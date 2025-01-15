import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/role/$gid/baggage/content-editor/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/baggage/content-editor/"!</div>
}
