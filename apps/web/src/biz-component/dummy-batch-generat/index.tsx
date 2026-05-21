import type { SubmitHandler } from 'react-hook-form';
import {
  registerInputNumberProps,
  registerSelectSingleNumebrProps,
} from '@/components';
import { CLAZZ, GENDER } from '@/config';
import { trpc } from '@/trpc';
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Select,
  SelectItem,
  useDisclosure,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import type { BatchGenerateDummySchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

const schema = z.object({
  accountNum: z.number().int().min(1).max(100),
  defaultGender: z.number().optional(),
  defaultPolar: z.number().optional(),
});

type BatchGenerationSchema = z.infer<typeof schema>;

interface BatchGenerationModalProps {
  onSuccess?: () => void;
}

export const BatchGenerationModal = (props: BatchGenerationModalProps) => {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();

  const batchGenerateMutation = trpc.dummy.batchGenerate.useMutation({
    onSuccess: (data) => {
      toast.success(
        `批量生成结束，共生成${data.totalLength}个账号，成功${data.successCount}个，失败${data.errorCount}个`,
      );
      props.onSuccess?.();
      onClose();
    },
    onError: (error) => {
      toast.error(`批量生成失败，${error.message}`);
    },
  });

  const {
    reset,
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<BatchGenerationSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      accountNum: 1,
    },
  });

  const onSubmit: SubmitHandler<BatchGenerationSchema> = async (data) => {
    if (data.defaultGender === 0) {
      data.defaultGender = undefined;
    }
    if (data.defaultPolar === 0) {
      data.defaultPolar = undefined;
    }

    await batchGenerateMutation.mutateAsync(
      data as unknown as BatchGenerateDummySchema,
    );
  };

  return (
    <>
      <Button
        size="sm"
        onPress={() => {
          reset();
          onOpen();
        }}
      >
        批量生成
      </Button>
      <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
        <ModalContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalHeader className="flex flex-col gap-1">
              批量添加虚拟终端
            </ModalHeader>
            <ModalBody>
              <Controller
                name="accountNum"
                control={control}
                render={(rendProps) => {
                  return (
                    <Input
                      label="生成数量"
                      {...registerInputNumberProps(rendProps)}
                    />
                  );
                }}
              />
              <Controller
                name="defaultGender"
                control={control}
                render={(rendProps) => {
                  return (
                    <Select
                      label="指定性别"
                      placeholder="为空时会随机生成性别"
                      {...registerSelectSingleNumebrProps(rendProps)}
                    >
                      {Object.entries({ ...GENDER, 0: '随机' }).map(
                        ([key, value]) => (
                          <SelectItem key={key} value={key}>
                            {value}
                          </SelectItem>
                        ),
                      )}
                    </Select>
                  );
                }}
              />
              <Controller
                name="defaultPolar"
                control={control}
                render={(rendProps) => {
                  return (
                    <Select
                      size="sm"
                      label="指定门派"
                      placeholder="为空时会随机生成门派"
                      {...registerSelectSingleNumebrProps(rendProps)}
                    >
                      {Object.entries({ ...CLAZZ, 0: '随机' }).map(
                        ([key, value]) => (
                          <SelectItem key={key} value={key}>
                            {value}
                          </SelectItem>
                        ),
                      )}
                    </Select>
                  );
                }}
              />
            </ModalBody>
            <ModalFooter>
              <Button color="primary" type="submit" isLoading={isSubmitting}>
                确认生成
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </>
  );
};
