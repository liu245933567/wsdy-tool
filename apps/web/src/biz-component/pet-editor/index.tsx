'use client';

import type { CodeEditorAction } from '@/components/code-editor';
import { useEffect, useRef } from 'react';
import { CodeEditor, CodeEditorActionButton } from '@/components/code-editor';
import { trpc } from '@/trpc';
import { BaseContent } from '@wdt/wd-content';
import { toast } from 'react-toastify';

export const UserContainerDataContentEditor = ({ gid }: { gid: string }) => {
  const containerInfoQuery = trpc.role.container.info.useQuery({ gid });

  const containerCoverMutation = trpc.role.container.cover.useMutation({
    onSuccess: () => {
      void containerInfoQuery.refetch();
      toast.success('保存成功');
      contentActionRef.current?.exitFullscreen();
    },
    onError: (error) => {
      toast.error(error.message ?? '保存失败');
    },
  });

  const contentActionRef = useRef<CodeEditorAction>(undefined);

  useEffect(() => {
    if (containerInfoQuery.data) {
      contentActionRef.current?.setValue(
        BaseContent.deformat(containerInfoQuery.data.content),
      );
    }
  }, [containerInfoQuery.data]);

  useEffect(() => {
    if (
      containerInfoQuery.error?.message.includes('Content Serialization Error')
    ) {
      const arr = containerInfoQuery.error.message.split('the content is:');

      contentActionRef.current?.setValue(BaseContent.deformat(arr[1]));
    }
  }, [containerInfoQuery.error]);

  return (
    <CodeEditor
      actionRef={contentActionRef}
      className="h-[calc(100vh-100px)]"
      title="Content 编辑"
      actionRender={(action) => {
        return [
          <CodeEditorActionButton
            tooltip="提交修改"
            icon="formkit:submit"
            key="submit"
            isLoading={containerCoverMutation.isPending}
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              containerCoverMutation.mutate({ gid, content: zipedContent });
            }}
          />,
          <CodeEditorActionButton
            tooltip="刷新"
            icon="material-symbols:refresh"
            key="refresh"
            isLoading={containerInfoQuery.isFetching}
            onPress={() => {
              void containerInfoQuery.refetch();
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
