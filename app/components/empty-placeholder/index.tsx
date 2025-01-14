import { Icon } from "@iconify/react";

interface EmptyPlaceholderProps {
  message?: React.ReactNode;
}

export const EmptyPlaceholder = ({ message }: EmptyPlaceholderProps) => {
  return (
    <div className="flex flex-col items-center my-8 justify-center">
      <Icon icon="twemoji:empty-nest" width={52} className="mb-4" />
      <div className="text-md text-default-500">{message || "暂无数据"}</div>
    </div>
  );
};
