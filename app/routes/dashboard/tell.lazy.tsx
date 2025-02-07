import { trpc } from '@/trpc';
import { Button } from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import { toast } from 'react-toastify';

export const Route = createLazyFileRoute('/dashboard/tell')({
  component: RouteComponent,
});

function RouteComponent() {
  const tellExMutation = trpc.dummy.tellEx.useMutation({
    onSuccess: () => {
      toast.success('发送成功');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const blockUserMutation = trpc.dummy.blockUser.useMutation({
    onSuccess: () => {
      toast.success('封闭成功');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  return (
    <div>
      <Button
        onPress={() =>
          tellExMutation.mutate({
            name: '测002',
            gid: '67A60128BACED30001F9',
            content: '<tz>测试喊话测试喊话测试喊话测试喊话测试喊话测试喊话测试喊话',
          })
        }
      >
        发送
      </Button>

      <Button
        onPress={() =>
          blockUserMutation.mutate({
            name: '测002',
            gid: '67A60128BACED30001F9',
            time: 2 * 60,
            reason: '违规发言',
          })
        }
      >
        封闭
      </Button>
    </div>
  );
}
