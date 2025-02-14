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
  useDisclosure,
} from '@heroui/react';

interface QuickImportEquipmentProps {
  onSuccess?: (data: unknown) => void;
}

export const QuickImportEquipment = (props: QuickImportEquipmentProps) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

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
                mutationFn={async () => {
                  return Promise.resolve({
                    success: true,
                  });
                }}
                onSendSuccess={() => {
                  onClose();
                  props.onSuccess?.({
                    success: true,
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
                    success: true,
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
                    success: true,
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
                    success: true,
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
                    success: true,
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
