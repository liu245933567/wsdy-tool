import { SendMail, SendMailDoc } from '@/components/send-mail';
import { trpc } from '@/trpc';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/role/$gid/mail/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const sendMailMutation = trpc.role.mail.send.useMutation();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 h-full">
      <div>
        <SendMail
          mutationFn={async ({ records }) =>
            sendMailMutation.mutateAsync({
              gid,
              mails: records,
            })
          }
        />
      </div>
      <div className="xl:col-span-2">
        <SendMailDoc className="h-full" />
      </div>
    </div>
  );
}
