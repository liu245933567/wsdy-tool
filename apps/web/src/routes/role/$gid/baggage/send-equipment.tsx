import { SendEquipment } from '@/components/send-equipment';
import { trpc } from '@/trpc';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/role/$gid/baggage/send-equipment')({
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

  const sendEquipmentMutation = trpc.role.equipment.useMutation();

  return (
    <SendEquipment
      mutationFn={async ({ records }) =>
        sendEquipmentMutation.mutateAsync({
          gid,
          equips: records,
        })
      }
      onSendSuccess={() => {
        void roleBaggageQuery.refetch();
      }}
    />
  );
}
