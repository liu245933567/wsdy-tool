import { SendHorcrux } from '@/components/send-horcrux';
import { trpc } from '@/trpc';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/role/$gid/baggage/send-horcrux/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const roleBaggageQuery = trpc.role.baggage.info.useQuery(
    { gid },
    {
      enabled: false,
    },
  );

  const sendHorcruxMutation = trpc.role.horcrux.useMutation();

  return (
    <SendHorcrux
      mutationFn={async ({ records }) =>
        sendHorcruxMutation.mutateAsync({
          gid,
          horcruxs: records,
        })
      }
      onSendSuccess={() => {
        void roleBaggageQuery.refetch();
      }}
    />
  );
}
