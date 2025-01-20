import type { CodeEditorAction } from '@/components/code-editor';
import { useEffect, useRef } from 'react';
import { CodeEditor, CodeEditorActionButton } from '@/components/code-editor';
import { SendTaiyin } from '@/components/send-taiyin';
import { trpc, trpcQueryUtils } from '@/trpc';
import { Skeleton } from '@heroui/react';
import { createFileRoute } from '@tanstack/react-router';
import { BaseContent } from '@wdt/wd-content';
import { toast } from 'react-toastify';

const TaiyinContentEditor = ({ gid }: { gid: string }) => {
  const contentActionRef = useRef<CodeEditorAction>(undefined);

  const taiyinInfoQuery = trpc.role.taiyin.info.useQuery({ gid });

  const taiyinCoverMutation = trpc.role.taiyin.cover.useMutation({
    onSuccess: () => {
      void taiyinInfoQuery.refetch();
      toast.success('保存成功');
      contentActionRef.current?.exitFullscreen();
    },
    onError: (error) => {
      toast.error(error.message || '保存失败');
    },
  });

  useEffect(() => {
    if (taiyinInfoQuery.data?.content) {
      contentActionRef.current?.setValue(
        BaseContent.deformat(taiyinInfoQuery.data.content),
      );
    }
  }, [taiyinInfoQuery.data]);

  if (taiyinInfoQuery.error) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="text-center text-sm text-gray-500">获取数据失败了~</div>
        <div className="text-center text-sm text-gray-500">
          {taiyinInfoQuery.error.message}
        </div>
      </div>
    );
  }

  if (taiyinInfoQuery.isLoading) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  return (
    <CodeEditor
      actionRef={contentActionRef}
      className="h-[calc(100vh-100px)]"
      title="太阴之气 Content 编辑"
      actionRender={(action) => {
        return [
          <CodeEditorActionButton
            tooltip="提交修改"
            icon="formkit:submit"
            key="submit"
            isLoading={taiyinCoverMutation.isPending}
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              taiyinCoverMutation.mutate({
                gid,
                content: zipedContent,
              });
            }}
          />,
          <CodeEditorActionButton
            tooltip="刷新"
            icon="material-symbols:refresh"
            key="rfresh"
            isLoading={taiyinInfoQuery.isLoading}
            onPress={() => {
              void taiyinInfoQuery.refetch();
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

export const Route = createFileRoute('/role/$gid/taiyin/')({
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();

  const taiyinSendMutation = trpc.role.taiyin.send.useMutation();

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div>
        <SendTaiyin
          mutationFn={({ records }) =>
            taiyinSendMutation.mutateAsync({
              gid: params.gid,
              taiyins: records,
            })
          }
          onSendSuccess={() => {
            void trpcQueryUtils.role.taiyin.info.invalidate();
          }}
        />
      </div>
      <div className="xl:col-span-2">
        <TaiyinContentEditor gid={params.gid} />
      </div>
    </div>
  );
}
