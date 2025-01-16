import {
  Button,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@nextui-org/react";

const Update = () => {
  const { isOpen, onOpenChange } = useDisclosure();
  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalHeader>更新</ModalHeader>
          <ModalBody>
            <p>
              确认退出后，应用将关闭，并且会终止所有该应用所正在运行的任务，请确认后操作
            </p>
          </ModalBody>
          <ModalFooter>
            <Button color="danger" variant="light">
              确认退出
            </Button>
            <Button color="primary">最小化到系统托盘</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Button
        className="h-10 w-[163px] border-1 border-default-100 px-[16px] py-[10px] text-small font-medium leading-5"
        radius="full"
        color="primary"
      >
        立刻更新
      </Button>
    </>
  );
};

export default Update;
