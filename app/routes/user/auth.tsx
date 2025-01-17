import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/user/auth')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/user/auth"!</div>
}
