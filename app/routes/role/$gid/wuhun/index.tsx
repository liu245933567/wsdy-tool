import type { CodeEditorAction } from '@/components/code-editor';
import { useEffect, useRef } from 'react';
import { CodeEditor, CodeEditorActionButton } from '@/components/code-editor';
import { SendWuhun } from '@/components/send-wuhun';
import { trpc, trpcQueryUtils } from '@/trpc';
import { Skeleton } from '@heroui/react';
import { createFileRoute } from '@tanstack/react-router';
import { BaseContent } from '@wdt/wd-content';
import { toast } from 'react-toastify';

const WuhunContentEditor = ({ gid }: { gid: string }) => {
  const contentActionRef = useRef<CodeEditorAction>(undefined);

  const wuhunInfoQuery = trpc.role.wuhun.info.useQuery({ gid });

  const wuhunCoverMutation = trpc.role.wuhun.cover.useMutation({
    onSuccess: () => {
      toast.success('保存成功');
      void wuhunInfoQuery.refetch();
      contentActionRef.current?.exitFullscreen();
    },
    onError: (error) => {
      toast.error(error.message || '保存失败');
    },
  });

  useEffect(() => {
    if (wuhunInfoQuery.data?.content) {
      contentActionRef.current?.setValue(
        BaseContent.deformat(wuhunInfoQuery.data.content),
      );
    }
  }, [wuhunInfoQuery.data]);

  if (wuhunInfoQuery.error) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="text-center text-sm text-gray-500">获取数据失败了~</div>
        <div className="text-center text-sm text-gray-500">
          {wuhunInfoQuery.error.message}
        </div>
      </div>
    );
  }

  if (wuhunInfoQuery.isPending || !wuhunInfoQuery.data) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  return (
    <CodeEditor
      actionRef={contentActionRef}
      className="h-[calc(100vh-100px)]"
      title="武魂精魄 Content 编辑"
      actionRender={(action) => {
        return [
          <CodeEditorActionButton
            tooltip="提交修改"
            icon="formkit:submit"
            key="submit"
            isLoading={wuhunCoverMutation.isPending}
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              wuhunCoverMutation.mutate({
                gid,
                content: zipedContent,
              });
            }}
          />,
          <CodeEditorActionButton
            tooltip="复制压缩后的报文"
            icon="ph:copy"
            key="copy"
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              window.navigator.clipboard
                .writeText(zipedContent)
                .then(() => {
                  toast.success('复制成功');
                })
                .catch(() => {
                  toast.error('复制成功');
                });
            }}
          />,
        ];
      }}
    />
  );
};

export const Route = createFileRoute('/role/$gid/wuhun/')({
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();

  const wuhunSendMutation = trpc.role.wuhun.send.useMutation();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div>
        <SendWuhun
          mutationFn={({ records }) =>
            wuhunSendMutation.mutateAsync({
              gid: params.gid,
              wuhuns: records,
            })
          }
          onSendSuccess={() => {
            void trpcQueryUtils.role.wuhun.info.invalidate();
          }}
        />
      </div>
      <div className="xl:col-span-2">
        <WuhunContentEditor gid={params.gid} />
      </div>
    </div>
  );
}
