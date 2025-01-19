import type { CodeEditorAction } from '@/components/code-editor';
import { useEffect, useRef } from 'react';
import { CodeEditor, CodeEditorActionButton } from '@/components/code-editor';
import { trpc } from '@/trpc';
import { createFileRoute } from '@tanstack/react-router';
import { BaseContent } from '@wdt/wd-content';
import { toast } from 'react-toastify';

export const Route = createFileRoute('/role/$gid/baggage/content-editor/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const contentActionRef = useRef<CodeEditorAction>(undefined);

  const baggageInfoQuery = trpc.role.baggage.info.useQuery({
    gid,
  });

  const { mutate, isPending: isSubmiting } =
    trpc.role.baggage.cover.useMutation({
      onSuccess: () => {
        toast.success('保存成功');
        void baggageInfoQuery.refetch();
        contentActionRef.current?.exitFullscreen();
      },
      onError: (error) => {
        toast.error(error.message || '保存失败');
      },
    });

  useEffect(() => {
    if (baggageInfoQuery.data?.carryContent) {
      contentActionRef.current?.setValue(
        BaseContent.deformat(baggageInfoQuery.data.carryContent),
      );
    }
  }, [baggageInfoQuery.data?.carryContent]);

  return (
    <CodeEditor
      actionRef={contentActionRef}
      className="h-[calc(100vh-100px)]"
      title="Carry Content 编辑"
      actionRender={(action) => {
        return [
          <CodeEditorActionButton
            tooltip="提交修改"
            icon="formkit:submit"
            key="submit"
            isLoading={isSubmiting}
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              mutate({ gid, content: zipedContent });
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
}
