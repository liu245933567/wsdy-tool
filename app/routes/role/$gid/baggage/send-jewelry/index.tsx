import { SendJewelry } from '@/components/send-jewelry';
import { trpc } from '@/trpc';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/role/$gid/baggage/send-jewelry/')({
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

  const sendJewelryMutation = trpc.role.jewelry.useMutation();

  return (
    <SendJewelry
      mutationFn={async ({ jewelrys }) =>
        sendJewelryMutation.mutateAsync({
          gid,
          jewelrys,
        })
      }
      onSendSuccess={() => {
        void roleBaggageQuery.refetch();
      }}
    />
  );
}
