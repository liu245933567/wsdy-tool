import type { DrawerProps } from '@heroui/react';
import { useRef } from 'react';
import { SendEquipmentCustom } from '@/components/send-equipment/equipment-form';
import { SendHorcruxCustom } from '@/components/send-horcrux/horcrux-form';
import { SendJewelryCustom } from '@/components/send-jewelry';
import { SendTaiyinCustom } from '@/components/send-taiyin/custom';
import { SendWuhunCustom } from '@/components/send-wuhun/custom';
import {
  Chip,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
  Tab,
  Tabs,
  useDisclosure,
} from '@heroui/react';
import { UserCarryDataContent } from '@wdt/wd-content';

interface QuickImportEquipmentProps {
  onSuccess?: (data: { content: string }) => void;
}

type QuickImportDrawerProps = Pick<DrawerProps, 'isOpen' | 'onOpenChange'> & {
  onSuccess?: (data: { content: string }) => void;
};

export const QuickImportDrawer = (props: QuickImportDrawerProps) => {
  const { isOpen, onOpenChange } = props;

  const contentString = useRef<string>('');

  return (
    <Drawer
      aria-label="dashboard-sidebar"
      isOpen={isOpen}
      placement="right"
      onOpenChange={onOpenChange}
    >
      <DrawerContent>
        {(onClose) => (
          <DrawerBody>
            <Tabs>
              <Tab key="equipment" title="装备">
                <SendEquipmentCustom
                  submitButtonText="确认添加"
                  hiddenTemplate
                  hiddenSuccessToast
                  mutationFn={async ({ records }) => {
                    if (!records?.[0]) {
                      throw new Error('请选择装备');
                    }

                    const obj =
                      UserCarryDataContent.transformEquipItemToContentObject(
                        records[0],
                      );

                    contentString.current = UserCarryDataContent.stringify(obj);

                    return Promise.resolve({
                      success: true,
                    });
                  }}
                  onSendSuccess={() => {
                    if (contentString.current) {
                      props.onSuccess?.({
                        content: contentString.current,
                      });
                    }
                    onClose();
                  }}
                />
              </Tab>
              <Tab key="horcrux" title="魂器" isDisabled>
                <SendHorcruxCustom
                  submitButtonText="确认添加"
                  hiddenSuccessToast
                  hiddenTemplate
                  mutationFn={() => {
                    return Promise.resolve({
                      success: true,
                    });
                  }}
                  onSendSuccess={() => {
                    onClose();
                    props.onSuccess?.({
                      content: '',
                    });
                  }}
                />
              </Tab>
              <Tab key="jewelry" title="首饰" isDisabled>
                <SendJewelryCustom
                  submitText="确认添加"
                  hiddenTemplate={true}
                  mutationFn={() => {
                    return Promise.resolve({
                      success: true,
                    });
                  }}
                  onSendSuccess={() => {
                    onClose();
                    props.onSuccess?.({
                      content: '',
                    });
                  }}
                />
              </Tab>
              <Tab key="wuhun" title="武魂" isDisabled>
                <SendWuhunCustom
                  submitButtonText="确认添加"
                  hiddenTemplate
                  mutationFn={() => {
                    return Promise.resolve({
                      success: true,
                    });
                  }}
                  onSendSuccess={() => {
                    onClose();
                    props.onSuccess?.({
                      content: '',
                    });
                  }}
                />
              </Tab>
              <Tab key="taiyin" title="神魂" isDisabled>
                <SendTaiyinCustom
                  submitButtonText="确认添加"
                  hiddenTemplate
                  mutationFn={() => {
                    return Promise.resolve({
                      success: true,
                    });
                  }}
                  onSendSuccess={() => {
                    onClose();
                    props.onSuccess?.({
                      content: '',
                    });
                  }}
                />
              </Tab>
            </Tabs>
          </DrawerBody>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export const QuickImportEquipment = (props: QuickImportEquipmentProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const contentString = useRef<string>('');

  return (
    <>
      <Chip
        onClick={() => {
          onOpen();
        }}
        className="cursor-pointer"
      >
        装备
      </Chip>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        placement="right"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <DrawerHeader className="pb-0 pl-0">添加装备</DrawerHeader>
              <SendEquipmentCustom
                submitButtonText="确认添加"
                hiddenTemplate
                hiddenSuccessToast
                mutationFn={async ({ records }) => {
                  if (!records?.[0]) {
                    throw new Error('请选择装备');
                  }

                  const obj =
                    UserCarryDataContent.transformEquipItemToContentObject(
                      records[0],
                    );

                  contentString.current = UserCarryDataContent.stringify(obj);

                  return Promise.resolve({
                    success: true,
                  });
                }}
                onSendSuccess={() => {
                  if (contentString.current) {
                    props.onSuccess?.({
                      content: contentString.current,
                    });
                  }
                  onClose();
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export const QuickImportHorcrux = (props: QuickImportEquipmentProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Chip
        onClick={() => {
          onOpen();
        }}
        className="cursor-pointer"
      >
        魂器
      </Chip>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        placement="right"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <DrawerHeader className="pb-0 pl-0">添加魂器</DrawerHeader>
              <SendHorcruxCustom
                submitButtonText="确认添加"
                hiddenTemplate
                mutationFn={async () => {
                  return Promise.resolve({
                    success: true,
                  });
                }}
                onSendSuccess={() => {
                  onClose();
                  props.onSuccess?.({
                    content: '',
                  });
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export const QuickImportJewelry = (props: QuickImportEquipmentProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Chip
        onClick={() => {
          onOpen();
        }}
        className="cursor-pointer"
      >
        首饰
      </Chip>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        placement="right"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <DrawerHeader className="pb-0 pl-0">添加首饰</DrawerHeader>
              <SendJewelryCustom
                submitText="确认添加"
                hiddenTemplate={true}
                mutationFn={async () => {
                  return Promise.resolve({
                    success: true,
                  });
                }}
                onSendSuccess={() => {
                  onClose();
                  props.onSuccess?.({
                    content: '',
                  });
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export const QuickImportWuhun = (props: QuickImportEquipmentProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Chip
        onClick={() => {
          onOpen();
        }}
        className="cursor-pointer"
      >
        武魂
      </Chip>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        placement="right"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <DrawerHeader className="pb-0 pl-0">添加武魂</DrawerHeader>
              <SendWuhunCustom
                submitButtonText="确认添加"
                hiddenTemplate
                mutationFn={async () => {
                  return Promise.resolve({
                    success: true,
                  });
                }}
                onSendSuccess={() => {
                  onClose();
                  props.onSuccess?.({
                    content: '',
                  });
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};

export const QuickImportTaiyin = (props: QuickImportEquipmentProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Chip
        onClick={() => {
          onOpen();
        }}
        className="cursor-pointer"
      >
        神魂
      </Chip>
      <Drawer
        aria-label="dashboard-sidebar"
        isOpen={isOpen}
        placement="right"
        onOpenChange={onOpenChange}
      >
        <DrawerContent>
          {(onClose) => (
            <DrawerBody>
              <DrawerHeader className="pb-0 pl-0">添加神魂</DrawerHeader>
              <SendTaiyinCustom
                submitButtonText="确认添加"
                hiddenTemplate
                mutationFn={async () => {
                  return Promise.resolve({
                    success: true,
                  });
                }}
                onSendSuccess={() => {
                  onClose();
                  props.onSuccess?.({
                    content: '',
                  });
                }}
              />
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
};
