import { Icon } from "@iconify/react";
import { TRPCClientErrorBase } from "@trpc/client";

interface ErrorPlaceholderProps {
  error: Error | string | TRPCClientErrorBase<any>;
}

export const ErrorPlaceholder = ({ error }: ErrorPlaceholderProps) => {
  return (
    <div>
      <Icon icon="mdi:alert-circle" />
      <div>{typeof error === "string" ? error : error.message}</div>
    </div>
  );
};
