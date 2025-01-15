import {
  Button,
  ButtonProps,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@nextui-org/react";

interface ElectronCloseButtonProps extends ButtonProps {
  onClose?: () => void;
}

export function ElectronMinimizeButton({
  onClose,
  onPress,
  ...props
}: ElectronCloseButtonProps) {
  const aaa = [
    {
      aaa: "1212",

      aaaaaa: "1212",
    },
  ];

  return (
    <Button
      onPress={(evt) => {
        window.ipcRenderer?.invoke("minimize-window");
        onPress?.(evt);
      }}
      {...props}
    />
  );
}

export function ElectronCloseButton({
  onClose,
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
                    window.ipcRenderer?.invoke("close-window");
                  }}
                >
                  确认退出
                </Button>
                <Button
                  color="primary"
                  onPress={() => {
                    onClose();

                    setTimeout(() => {
                      window.ipcRenderer?.invoke("minimize-to-tray");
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
