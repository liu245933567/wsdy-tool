import { createLazyFileRoute } from '@tanstack/react-router'

export const Route = createLazyFileRoute('/tool/lpc')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/tool/content-editor"!</div>
}
