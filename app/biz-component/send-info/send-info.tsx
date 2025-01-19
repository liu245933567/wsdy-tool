'use client';

import { useMemo, useState } from 'react';
import { JewelryAttrInfo, SendJewelry } from '@/components/send-jewelry';
import { SendMail } from '@/components/send-mail';
import { AVATAR_ENUM } from '@/config';
import { allRolesQueryOptions } from '@/config/query';
import { trpc } from '@/trpc';
import {
  Avatar,
  Button,
  Card,
  CardBody,
  Chip,
  Drawer,
  DrawerBody,
  DrawerContent,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react/dist/iconify.js';
import { useMutation } from '@tanstack/react-query';
import {
  RoleInfoSimpleSchema,
  SendJewelryItem,
  SendMailItem,
} from '@wdt/schema';
import { produce } from 'immer';
import { uniqueId } from 'lodash-es';
import pLimit from 'p-limit';
import { toast } from 'react-toastify';
import { z } from 'zod';

interface SendItemInfo {
  mails: {
    id: string;
    item: SendMailItem;
  }[];
  jewelrys: {
    id: string;
    item: SendJewelryItem;
  }[];
}

const SendMailDrawer = ({
  onSelect,
}: {
  onSelect?: (items: { id: string; item: SendMailItem }[]) => void;
}) => {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  return (
    <>
      <Button
        size="sm"
        variant="light"
        color="primary"
        onPress={onOpen}
        startContent={<Icon icon="mdi:plus" width={18} />}
      >
        选择邮件
      </Button>
      <Drawer
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement="right"
        size="sm"
      >
        <DrawerContent>
          <DrawerBody>
            <SendMail
              inDrawer
              onSendSuccess={() => {
                onClose();
              }}
              mutationFn={({ records }) => {
                onSelect?.(
                  records.map((item) => ({
                    id: uniqueId(),
                    item,
                  })),
                );

                return Promise.resolve({
                  success: true,
                  message: 'silent',
                });
              }}
            />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

const SendJewelryDrawer = ({
  onSelect,
}: {
  onSelect?: (items: { id: string; item: SendJewelryItem }[]) => void;
}) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Button
        size="sm"
        variant="light"
        color="primary"
        onPress={onOpen}
        startContent={<Icon icon="mdi:plus" width={18} />}
      >
        选择首饰
      </Button>
      <Drawer
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement="right"
        size="sm"
      >
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerBody>
                <SendJewelry
                  inDrawer
                  onSendSuccess={() => {
                    onClose();
                  }}
                  mutationFn={({ jewelrys }) => {
                    onSelect?.(
                      jewelrys.map((item) => ({
                        id: uniqueId(),
                        item,
                      })),
                    );

                    return Promise.resolve({
                      success: true,
                      message: 'silent',
                    });
                  }}
                />
              </DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

const sendSchema = z.object({
  sendInfo: z.object({
    mails: z.array(SendMailItem),
    jewelrys: z.array(SendJewelryItem),
  }),
  roles: z.array(RoleInfoSimpleSchema).min(1),
});

type SendInfo = z.infer<typeof sendSchema>;

export default function SendInfo({
  selectGids,
  onSelect,
}: {
  selectGids?: string[];
  onSelect?: (gids: string[]) => void;
}) {
  const allRolesQuery = trpc.roles.allRoles.useQuery(
    undefined,
    allRolesQueryOptions,
  );

  const roleMailSendMutation = trpc.role.mail.send.useMutation();
  const roleJewelrySendMutation = trpc.role.jewelry.useMutation();

  const [sendItemInfo, setSendItemInfo] = useState<SendItemInfo>({
    mails: [],
    jewelrys: [],
  });

  const { mutate, isPending } = useMutation({
    onSuccess: () => {
      toast.info('发送完成, 请检查发送结果');
    },
    onError: (error) => {
      toast.error(error.message || '发送失败');
    },
    mutationFn: async (data: SendInfo) => {
      const { sendInfo, roles } = sendSchema.parse(data);

      const limit = pLimit(10);

      const list = roles.map((item) => {
        return limit(async () => {
          if (sendInfo.mails && sendInfo.mails.length > 0) {
            try {
              await roleMailSendMutation.mutateAsync({
                gid: item.gid,
                mails: sendInfo.mails,
              });
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
            } catch (error) {
              toast.error(`${item.roleName} 发送邮件失败`);
            }
          }

          if (sendInfo.jewelrys && sendInfo.jewelrys.length > 0) {
            try {
              await roleJewelrySendMutation.mutateAsync({
                gid: item.gid,
                jewelrys: sendInfo.jewelrys,
              });
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
            } catch (error) {
              toast.error(`${item.roleName} 发送首饰失败`);
            }
          }
        });
      });

      await Promise.all(list);

      return {
        success: true,
      };
    },
  });

  const selectRoles = useMemo(() => {
    if (!allRolesQuery.data) return [];
    return allRolesQuery.data.roleList.filter((item) =>
      selectGids?.includes(item.gid),
    );
  }, [allRolesQuery.data, selectGids]);

  const renderCount = (count: number) => {
    if (count === 0) return '';
    return `${count}个`;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="text-sm text-default-500">
          已选择{selectRoles.length}个角色
        </div>
        <div>
          {selectRoles.map((role) => {
            return (
              <Chip
                key={role.gid}
                avatar={
                  <Avatar
                    name={role.roleName}
                    src={AVATAR_ENUM[`${role.clazz}_${role.gender}`]}
                  />
                }
                variant="flat"
                onClose={() => {
                  onSelect?.(
                    selectGids?.filter((gid) => gid !== role.gid) ?? [],
                  );
                }}
              >
                {role.roleName}
              </Chip>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <div>当前已添加邮件 {renderCount(sendItemInfo.mails.length)}</div>
          <SendMailDrawer
            onSelect={(items) => {
              setSendItemInfo(
                produce((draft) => {
                  draft.mails.push(...items);
                }),
              );
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          {sendItemInfo.mails.map((item) => {
            return (
              <Card key={item.id}>
                <CardBody>
                  <div className="flex items-center text-tiny">
                    <div className="flex-grow">
                      <span className="mr-2">
                        <span className="text-default-500">标题： </span>
                        {item.item.title}
                      </span>
                      <span className="mr-2">
                        <span className="text-default-500">附加标题：</span>
                        {item.item.message}
                      </span>
                      <span>
                        <span className="text-default-500">附件：</span>
                        {item.item.attachment}
                      </span>
                    </div>
                    <div>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="light"
                        color="danger"
                        onPress={() => {
                          console.log('delete');
                          setSendItemInfo(
                            produce((draft) => {
                              draft.mails = draft.mails.filter(
                                (i) => i.id !== item.id,
                              );
                            }),
                          );
                        }}
                      >
                        <Icon icon="mdi:delete" width={18} />
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <div>当前已添加首饰 {renderCount(sendItemInfo.jewelrys.length)}</div>
          <SendJewelryDrawer
            onSelect={(items) => {
              setSendItemInfo(
                produce((draft) => {
                  draft.jewelrys.push(...items);
                }),
              );
            }}
          />
        </div>
        <div className="flex flex-col gap-2">
          {sendItemInfo.jewelrys.map((item, index) => {
            return (
              <Card key={item.id}>
                <CardBody className="flex flex-row items-center gap-2">
                  <div className="flex-grow">
                    <div className="flex items-center justify-between">
                      <div className="text-sm">{item.item.name}</div>
                    </div>
                    <JewelryAttrInfo
                      jewelry={item.item}
                      className="flex flex-wrap gap-2"
                    />
                  </div>

                  <div>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      onPress={() => {
                        // 复制当前首饰到下一位
                        setSendItemInfo(
                          produce((draft) => {
                            draft.jewelrys.splice(index + 1, 0, {
                              id: uniqueId(),
                              item: item.item,
                            });
                          }),
                        );
                      }}
                    >
                      <Icon icon="mdi:content-copy" width={16} />
                    </Button>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="light"
                      color="danger"
                      onPress={() => {
                        setSendItemInfo(
                          produce((draft) => {
                            draft.jewelrys = draft.jewelrys.filter(
                              (i) => i.id !== item.id,
                            );
                          }),
                        );
                      }}
                    >
                      <Icon icon="mdi:delete" width={18} />
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      </div>

      <Button
        className="w-full"
        color="primary"
        isLoading={isPending}
        isDisabled={
          selectRoles.length === 0 ||
          (sendItemInfo.mails.length === 0 &&
            sendItemInfo.jewelrys.length === 0)
        }
        onPress={() => {
          mutate({
            sendInfo: {
              mails: sendItemInfo.mails.map((item) => item.item),
              jewelrys: sendItemInfo.jewelrys.map((item) => item.item),
            },
            roles: selectRoles,
          });
        }}
      >
        确认发送
      </Button>
    </div>
  );
}
