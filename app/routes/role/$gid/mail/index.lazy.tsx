import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/role/$gid/mail/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/role/$gid/mail/"!</div>
}
