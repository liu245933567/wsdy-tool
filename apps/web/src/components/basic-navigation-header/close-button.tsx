import type { ButtonProps } from '@heroui/react';
import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from '@heroui/react';

interface ElectronCloseButtonProps extends ButtonProps {
  onClose?: () => void;
}

export function ElectronMinimizeButton({
  onPress,
  ...props
}: ElectronCloseButtonProps) {
  return (
    <Button
      onPress={(evt) => {
        void window.ipcRenderer?.invoke('minimize-window');
        onPress?.(evt);
      }}
      {...props}
    />
  );
}

export function ElectronMaximizeButton({
  onPress,
  ...props
}: ElectronCloseButtonProps) {
  return (
    <Button
      onPress={(evt) => {
        void window.ipcRenderer?.invoke('');
        onPress?.(evt);
      }}
      {...props}
    />
  );
}

export function ElectronCloseButton({
  onPress,
  ...props
}: ElectronCloseButtonProps) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Button
        onPress={(evt) => {
          onPress?.(evt);
          onOpen();
        }}
        {...props}
      />
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                退出应用
              </ModalHeader>
              <ModalBody>
                <p>
                  确认退出后，应用将关闭，并且会终止所有该应用所正在运行的任务，请确认后操作
                </p>
              </ModalBody>
              <ModalFooter>
                <Button
                  color="danger"
                  variant="light"
                  onPress={() => {
                    void window.ipcRenderer?.invoke('close-window');
                  }}
                >
                  确认退出
                </Button>
                <Button
                  color="primary"
                  onPress={() => {
                    onClose();

                    setTimeout(() => {
                      void window.ipcRenderer?.invoke('minimize-to-tray');
                    }, 500);
                  }}
                >
                  最小化到系统托盘
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
