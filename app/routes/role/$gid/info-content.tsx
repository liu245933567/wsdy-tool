import type { CodeEditorAction } from "@/components/code-editor";
import { useEffect, useRef } from "react";
import { CodeEditor, CodeEditorActionButton } from "@/components/code-editor";
import { trpc } from "@/trpc";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Button, Skeleton } from "@nextui-org/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BaseContent } from "@wdt/wd-content";
import { toast } from "react-toastify";

export const Route = createFileRoute("/role/$gid/info-content")({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const roleInfoQuery = trpc.role.info.useQuery({ gid });

  const contentActionRef = useRef<CodeEditorAction>(undefined);

  const { mutate, isPending: isSubmiting } = trpc.role.infoCover.useMutation({
    onSuccess: () => {
      void roleInfoQuery.refetch();
      toast.success("保存成功");
      contentActionRef.current?.exitFullscreen();
    },
    onError: (error) => {
      toast.error(error.message || "保存失败");
    },
  });

  useEffect(() => {
    if (roleInfoQuery.data?.userDataContent) {
      contentActionRef.current?.setValue(
        BaseContent.deformat(roleInfoQuery.data.userDataContent),
      );
    }
  }, [roleInfoQuery.data?.userDataContent]);

  if (roleInfoQuery.isFetching || !roleInfoQuery.data) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  return (
    <div className="h-full w-full">
      <CodeEditor
        actionRef={contentActionRef}
        className="h-full"
        title={
          <div className="flex items-center gap-2">
            <Button
              variant="light"
              size="sm"
              isIconOnly
              as={Link}
              to="/role/$gid"
            >
              <Icon icon="ph:arrow-left" width={20} />
            </Button>
            <span>Content 编辑</span>
          </div>
        }
        actionRender={(action) => {
          return [
            <CodeEditorActionButton
              tooltip="提交修改"
              icon="formkit:submit"
              key="submit"
              isLoading={isSubmiting}
              onPress={() => {
                const zipedContent = BaseContent.enformat(action.getValue());
                mutate({
                  gid,
                  content: zipedContent,
                });
              }}
            />,
            <CodeEditorActionButton
              tooltip="刷新"
              icon="formkit:refresh"
              key="refresh"
              isLoading={roleInfoQuery.isFetching}
              onPress={() => {
                void roleInfoQuery.refetch();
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
                    toast.success("复制成功");
                  })
                  .catch(() => {
                    toast.error("复制成功");
                  });
              }}
            />,
          ];
        }}
      />
    </div>
  );
}
