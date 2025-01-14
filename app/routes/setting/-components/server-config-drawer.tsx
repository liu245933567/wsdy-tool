import { trpc } from "@/trpc";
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
import {
  SubmitHandler,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WdServerConfigNextSchema } from "@wdt/schema";

interface ServerConfigDrawerProps {
  values?: WdServerConfigNextSchema;
  trigger: React.ReactNode;
  onSuccess?: () => void;
  buttonProps?: ButtonProps;
}

export function ServerConfigDrawer({
  values,
  trigger,
  buttonProps,
  onSuccess,
}: ServerConfigDrawerProps) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<WdServerConfigNextSchema>({
    values,
    resolver: zodResolver(WdServerConfigNextSchema),
  });

  const { mutateAsync: createServerConfig } =
    trpc.config.createServerConfig.useMutation({
      onError: (error) => {
        console.error(error);
      },
      onSuccess: () => {
        onSuccess?.();
      },
    });

  return (
    <>
      <Button onPress={onOpen} {...buttonProps}>
        {trigger}
      </Button>
      <Drawer as="form" isOpen={isOpen} onOpenChange={onOpenChange}>
        <DrawerContent>
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1">
                添加新服务器
              </DrawerHeader>
              <DrawerBody>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Nullam pulvinar risus non risus hendrerit venenatis.
                  Pellentesque sit amet hendrerit risus, sed porttitor quam.
                </p>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Nullam pulvinar risus non risus hendrerit venenatis.
                  Pellentesque sit amet hendrerit risus, sed porttitor quam.
                </p>
                <p>
                  Magna exercitation reprehenderit magna aute tempor cupidatat
                  consequat elit dolor adipisicing. Mollit dolor eiusmod sunt ex
                  incididunt cillum quis. Velit duis sit officia eiusmod Lorem
                  aliqua enim laboris do dolor eiusmod. Et mollit incididunt
                  nisi consectetur esse laborum eiusmod pariatur proident Lorem
                  eiusmod et. Culpa deserunt nostrud ad veniam.
                </p>
              </DrawerBody>
              <DrawerFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  关闭
                </Button>
                <Button color="primary" onPress={onClose}>
                  确定
                </Button>
              </DrawerFooter>
            </>
            // <Form>
            //   <DrawerHeader className="flex flex-col gap-1">
            //     添加新服务器
            //   </DrawerHeader>
            //   <DrawerBody>
            //     <p>
            //       Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            //       Nullam pulvinar risus non risus hendrerit venenatis.
            //       Pellentesque sit amet hendrerit risus, sed porttitor quam.
            //     </p>
            //     <p>
            //       Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            //       Nullam pulvinar risus non risus hendrerit venenatis.
            //       Pellentesque sit amet hendrerit risus, sed porttitor quam.
            //     </p>
            //     <p>
            //       Magna exercitation reprehenderit magna aute tempor cupidatat
            //       consequat elit dolor adipisicing. Mollit dolor eiusmod sunt ex
            //       incididunt cillum quis. Velit duis sit officia eiusmod Lorem
            //       aliqua enim laboris do dolor eiusmod. Et mollit incididunt
            //       nisi consectetur esse laborum eiusmod pariatur proident Lorem
            //       eiusmod et. Culpa deserunt nostrud ad veniam.
            //     </p>
            //   </DrawerBody>
            //   <DrawerFooter>
            //     <Button color="danger" variant="light" onPress={onClose}>
            //       关闭
            //     </Button>
            //     <Button color="primary" onPress={onClose}>
            //       确定
            //     </Button>
            //   </DrawerFooter>
            // </Form>
          )}
        </DrawerContent>
      </Drawer>
    </>
  );
}
