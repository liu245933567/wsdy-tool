import type { TRPCClientErrorBase } from "@trpc/client";
import { Icon } from "@iconify/react";

interface ErrorPlaceholderProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
