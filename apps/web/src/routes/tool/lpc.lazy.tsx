import type { CodeEditorAction } from '@/components/code-editor';
import { useRef } from 'react';
import { CodeEditor, CodeEditorActionButton } from '@/components/code-editor';
import { createLazyFileRoute } from '@tanstack/react-router';
import { BaseContent } from '@wdt/wd-content';
import { toast } from 'react-toastify';

export const Route = createLazyFileRoute('/tool/lpc')({
  component: RouteComponent,
});

function RouteComponent() {
  const contentActionRef = useRef<CodeEditorAction>(undefined);
  const jsonActionRef = useRef<CodeEditorAction>(undefined);

  return (
    <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-2">
      <CodeEditor
        title="Content 编辑"
        actionRef={contentActionRef}
        actionRender={(action) => [
          <CodeEditorActionButton
            tooltip="美化"
            icon="icon-park-outline:fireworks"
            key="pb"
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              action.setValue(BaseContent.deformat(zipedContent));
            }}
          />,
          <CodeEditorActionButton
            tooltip="压缩"
            icon="ph:file-zip"
            key="zip"
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              action.setValue(zipedContent);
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
          <CodeEditorActionButton
            tooltip="转换成 json"
            icon="tabler:json"
            key="json"
            onPress={() => {
              const zipedContent = BaseContent.enformat(action.getValue());
              const data = BaseContent.parse(zipedContent);
              jsonActionRef.current?.setValue(JSON.stringify(data, null, 2));
            }}
          />,
        ]}
      />

      <CodeEditor
        title="Json 编辑"
        actionRef={jsonActionRef}
        editorProps={{ language: 'json' }}
        actionRender={(action) => [
          <CodeEditorActionButton
            tooltip="转换成 content"
            icon="tabler:transform"
            key="content"
            onPress={() => {
              try {
                const jsonValue = action.getValue();

                if (!jsonValue) {
                  return;
                }

                const data = JSON.parse(jsonValue);

                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                const zipedContent = BaseContent.stringify(data);
                contentActionRef.current?.setValue(
                  BaseContent.deformat(zipedContent),
                );
              } catch (error) {
                console.error(error);
                toast.error('对不起，转换遇到了问题, 如需解决请联系开发者');
              }
            }}
          />,
          <CodeEditorActionButton
            tooltip="复制压缩后的报文"
            icon="ph:copy"
            key="copy"
            onPress={() => {
              const jsonValue = action.getValue();

              if (!jsonValue) {
                return;
              }

              const data = JSON.parse(jsonValue);

              // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
              const zipedContent = BaseContent.stringify(data);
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
        ]}
      />
    </div>
  );
}
