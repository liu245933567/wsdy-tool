import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/role/$gid/baggage/')({
  beforeLoad: ({ params }) => {
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    throw redirect({
      to: '/role/$gid/baggage/content-editor',
      params,
    });
  },
});
