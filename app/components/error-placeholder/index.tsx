import type { TRPCClientErrorBase } from '@trpc/client';
import { Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { Link } from '@tanstack/react-router';

interface ErrorPlaceholderProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  error: Error | string | TRPCClientErrorBase<any>;
}

export const ErrorPlaceholder = ({ error }: ErrorPlaceholderProps) => {
  const errorMessage = typeof error === 'string' ? error : error.message;

  if (errorMessage?.includes('请先登录')) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center gap-4 p-4">
        <div>
          <Icon icon="material-symbols:error-outline" width={64} />
        </div>
        <div>
          <Button as={Link} to="/auth/login">
            立即登录
          </Button>
        </div>
      </div>
    );
  }
  if (errorMessage?.includes('当前还未注册用户')) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center gap-4 p-4">
        <div>
          <Icon icon="material-symbols:error-outline" width={64} />
        </div>
        <div>
          <Button as={Link} to="/auth/reg">
            立即注册
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <Icon icon="mdi:alert-circle" />
      <div>{typeof error === 'string' ? error : error.message}</div>
    </div>
  );
};
