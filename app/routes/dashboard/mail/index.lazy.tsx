import { useState } from 'react';
import { MailTable } from '@/biz-component/mail-table';
import { SendMail, SendMailDoc } from '@/components/send-mail';
import { trpc, trpcQueryUtils } from '@/trpc';
import { Button, Progress } from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import pLimit from 'p-limit';

export const Route = createLazyFileRoute('/dashboard/mail/')({
  component: RouteComponent,
});

function RouteComponent() {
  const [totalGidNumber, setTotalGidNumber] = useState(0);
  const [successGidNumber, setSuccessGidNumber] = useState(0);
  const [failedGidNumber, setFailedGidNumber] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const [leftMode, setLeftMode] = useState<'tpl' | 'list'>('list');

  const sendMailMutation = trpc.role.mail.send.useMutation();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div>
        {!isPending ? (
          <div className="mb-4 flex h-8 items-center text-sm">
            发放全服邮件前请确认您要发送的内容, 以免造成不必要的事故!!!
          </div>
        ) : (
          <Progress
            label={`当前发放进度 (${successGidNumber + failedGidNumber}/${totalGidNumber})`}
            size="sm"
            value={successGidNumber + failedGidNumber}
            maxValue={totalGidNumber}
            showValueLabel={true}
            className="mb-4"
          />
        )}

        <SendMail
          mutationFn={async ({ records }) => {
            const gids = await trpcQueryUtils.roles.gids.fetch();

            if (!gids) {
              return {
                success: false,
              };
            }

            setIsPending(true);
            setTotalGidNumber(gids.length);
            setSuccessGidNumber(0);
            setFailedGidNumber(0);

            const limit = pLimit(10);

            const list = gids.map((item) => {
              return limit(async () => {
                try {
                  await sendMailMutation.mutateAsync({
                    gid: item.gid,
                    mails: records,
                  });
                  setSuccessGidNumber((prv) => prv + 1);
                  // eslint-disable-next-line @typescript-eslint/no-unused-vars
                } catch (error) {
                  setFailedGidNumber((prv) => prv + 1);
                }
              });
            });

            await Promise.all(list);

            setIsPending(false);

            return {
              success: true,
              data: null,
            };
          }}
        />

        <Button
          className="w-full"
          onPress={() => setLeftMode((prv) => (prv === 'tpl' ? 'list' : 'tpl'))}
        >
          {leftMode === 'tpl' ? '查看邮件列表' : '查看模板'}
        </Button>
      </div>
      <div className="xl:col-span-2">
        {leftMode === 'tpl' ? (
          <SendMailDoc className="h-[calc(100vh-100px)]" />
        ) : (
          <MailTable />
        )}
      </div>
    </div>
  );
}
