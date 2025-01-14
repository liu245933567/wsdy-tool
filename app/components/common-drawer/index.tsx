import {
  Button,
  ButtonProps,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  useDisclosure,
} from "@nextui-org/react";

interface CommonDrawerProps {
  title?: React.ReactNode;
  trigger: React.ReactNode;
  onSuccess?: () => void;
  buttonProps?: ButtonProps;
  children?: React.ReactNode;
}

/**
 * @deprecated
 * @param param0 
 * @returns 
 */
export function CommonDrawer({
  title,
  trigger,
  buttonProps,
  onSuccess,
  children,
}: CommonDrawerProps) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <Button onPress={onOpen} {...buttonProps}>
        {trigger}
      </Button>
      <Drawer isOpen={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                {title}
              </DrawerHeader>
              <DrawerBody>{children}</DrawerBody>
              <DrawerFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  关闭
                </Button>
                <Button color="primary" onPress={onClose}>
                  确定
                </Button>
              </DrawerFooter>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
