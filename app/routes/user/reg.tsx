import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/user/reg')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/user/reg"!</div>
}
