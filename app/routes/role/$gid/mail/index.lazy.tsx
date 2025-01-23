import { useCallback, useState } from 'react';
import { ChevronDownIcon } from '@/components';
import { SendMail, SendMailDoc } from '@/components/send-mail';
import { trpc } from '@/trpc';
import {
  Button,
  ButtonGroup,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
} from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/role/$gid/mail/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const [isOnline, setIsOnline] = useState(false);

  const sendMailMutation = trpc.role.mail.send.useMutation();

  const renderSubmitButton = useCallback(
    ({ isLoading }: { isLoading: boolean }) => {
      return (
        <ButtonGroup color="primary" className="flex">
          <Button type="submit" isLoading={isLoading} className="flex-grow">
            确认发送{isOnline ? '在线邮件' : ''}
          </Button>
          <Dropdown placement="bottom-end">
            <DropdownTrigger>
              <Button isIconOnly>
                <ChevronDownIcon />
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              disallowEmptySelection
              aria-label="Merge options"
              selectionMode="single"
              selectedKeys={isOnline ? ['online'] : ['offline']}
              onSelectionChange={(keys) => {
                const vals = [...keys];
                console.log('vals', vals);
                if (vals[0] === 'online') {
                  console.log('online');
                  setIsOnline(true);
                } else {
                  console.log('offline');
                  setIsOnline(false);
                }
              }}
              className="max-w-[300px]"
            >
              <DropdownItem
                key="offline"
                description="该模式下发送的邮件需要当前在线的玩家，下线后重新上线才能领取"
              >
                普通邮件
              </DropdownItem>
              <DropdownItem
                key="online"
                description="该模式需要配合更改o文件，玩家可在线实时查收邮件"
              >
                在线邮件
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </ButtonGroup>
      );
    },
    [isOnline],
  );

  return (
    <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div>
        <SendMail
          mutationFn={({ records }) =>
            sendMailMutation.mutateAsync({
              gid,
              isOnline,
              mails: records,
            })
          }
          renderSubmitButton={renderSubmitButton}
        />
      </div>
      <div className="xl:col-span-2">
        <SendMailDoc className="h-[calc(100vh-100px)]" />
      </div>
    </div>
  );
}
