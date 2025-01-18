"use client";

import type { EditorProps } from "@monaco-editor/react";
import type { ButtonProps } from "@nextui-org/react";
import { useImperativeHandle, useRef } from "react";
import { useThemeNextUI } from "@/hooks";
import { cn } from "@/utils";
import { Icon } from "@iconify/react";
import { Editor, loader } from "@monaco-editor/react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Skeleton,
  Tooltip,
} from "@nextui-org/react";
import { useFullscreen } from "ahooks";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api.js";
import { useIsClient } from "usehooks-ts";

loader.config({
  monaco,
});

export type EditorInstance = Parameters<NonNullable<EditorProps["onMount"]>>[0];

export interface CodeEditorAction {
  toggleFullscreen: () => void;
  enterFullscreen: () => void;
  exitFullscreen: () => void;
  setValue: (value: string) => void;
  getValue: () => string;
}

interface CodeEditorProps {
  title: React.ReactNode;
  className?: string;
  classNames?: {
    card?: string;
    header?: string;
    body?: string;
    action?: string;
  };
  actionRender?: (action: CodeEditorAction) => React.ReactNode[];
  footerRender?: (action: CodeEditorAction) => React.ReactNode;
  editorProps?: EditorProps;
  actionRef?: React.RefObject<CodeEditorAction | undefined>;
}

export const CodeEditorActionButton = (
  props: ButtonProps & {
    icon: string;
    tooltip?: string;
  },
) => {
  const { icon, tooltip, ...rest } = props;

  const renderButtonDom = () => {
    return (
      <Button isIconOnly variant="light" size="sm" {...rest}>
        <Icon icon={icon} width={20} />
      </Button>
    );
  };

  if (!tooltip) {
    return renderButtonDom();
  }

  return <Tooltip content={tooltip}>{renderButtonDom()}</Tooltip>;
};

export const CodeEditor = (props: CodeEditorProps) => {
  const {
    title,
    className,
    actionRender,
    footerRender,
    classNames,
    editorProps,
    actionRef,
  } = props;

  const { theme } = useThemeNextUI();

  const ref = useRef(null);

  const currentValue = useRef<string>(null);

  // const [isMounted, setMounted] = useState(false);

  const editorRef = useRef<EditorInstance>(null);

  const [isFullscreen, { toggleFullscreen, enterFullscreen, exitFullscreen }] =
    useFullscreen(ref);

  const isClient = useIsClient();

  const actions: CodeEditorAction = {
    toggleFullscreen,
    enterFullscreen,
    exitFullscreen,
    setValue: (value: string) => {
      currentValue.current = value;
      editorRef.current?.setValue(value);
    },
    getValue: () => {
      return editorRef.current?.getValue() || "";
    },
  };

  useImperativeHandle(actionRef, () => actions);

  const renderActions = () => {
    const inputActionDoms = actionRender?.(actions) ?? [];

    return [
      ...inputActionDoms,
      <CodeEditorActionButton
        icon={
          isFullscreen
            ? "icon-park-outline:off-screen-one"
            : "icon-park-outline:full-screen-one"
        }
        key="fs"
        tooltip="全屏"
        onPress={() => {
          toggleFullscreen();
        }}
      />,
    ];
  };

  if (!isClient) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  return (
    <Card ref={ref} className={cn(className, classNames?.card)}>
      <CardHeader className={cn("flex justify-between", classNames?.header)}>
        <div>{title}</div>
        <div className={cn("flex gap-2", classNames?.action)}>
          {renderActions()}
        </div>
      </CardHeader>
      <CardBody className={cn("p-0", classNames?.body)}>
        <Editor
          height="100%"
          theme={theme === "light" ? "light" : "vs-dark"}
          onMount={(editor) => {
            // setMounted(true);
            if (currentValue.current) {
              editor.setValue(currentValue.current);
            }
            editorRef.current = editor;
          }}
          {...editorProps}
        />
      </CardBody>
      <CardFooter className={cn(footerRender ? "flex" : "hidden")}>
        {footerRender?.(actions)}
      </CardFooter>
    </Card>
  );
};
