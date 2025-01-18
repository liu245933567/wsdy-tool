import type { CodeEditorAction } from '@/components/code-editor';
import { useRef } from 'react';
import { CodeEditor, CodeEditorActionButton } from '@/components/code-editor';
import { trpc } from '@/trpc';
import { createLazyFileRoute } from '@tanstack/react-router';
import { toast } from 'react-toastify';

export const Route = createLazyFileRoute('/tool/sdk')({
  component: RouteComponent,
});

function RouteComponent() {
  const encodeActionRef = useRef<CodeEditorAction>(undefined);
  const decodeActionRef = useRef<CodeEditorAction>(undefined);

  const decryptMutation = trpc.tool.sdk.decrypt.useMutation({
    onSuccess: (data) => {
      decodeActionRef.current?.setValue(data.data);
    },
    onError: (error) => {
      console.log(error.data?.zodError?.fieldErrors);
      toast.error(
        error.data?.zodError?.fieldErrors.encodeText?.[0] ?? '出错了',
      );
    },
  });
  const encryptMutation = trpc.tool.sdk.encrypt.useMutation({
    onSuccess: (data) => {
      encodeActionRef.current?.setValue(data.data);
    },
    onError: (error) => {
      toast.error(
        error.data?.zodError?.fieldErrors.decodeText?.[0] ?? '出错了',
      );
    },
  });

  return (
    <div className="grid h-full grid-cols-2 gap-4">
      <CodeEditor
        title="密文"
        actionRef={encodeActionRef}
        actionRender={(action) => [
          <CodeEditorActionButton
            tooltip="解密"
            icon="ion:arrow-redo-sharp"
            key="zip"
            isLoading={decryptMutation.isPending}
            onPress={() => {
              decryptMutation.mutate({ encodeText: action.getValue() });
            }}
          />,
        ]}
      />
      <CodeEditor
        title="明文"
        actionRef={decodeActionRef}
        editorProps={{ language: 'json' }}
        actionRender={(action) => [
          <CodeEditorActionButton
            tooltip="加密"
            icon="ion:arrow-undo"
            key="zip"
            isLoading={encryptMutation.isPending}
            onPress={() => {
              encryptMutation.mutate({ decodeText: action.getValue() });
            }}
          />,
        ]}
      />
    </div>
  );
}
