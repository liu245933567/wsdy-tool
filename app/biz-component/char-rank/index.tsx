import type { SubmitHandler } from 'react-hook-form';
import { trpc } from '@/trpc';
import { Button, Card, CardBody, CardHeader, Input } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import pLimit from 'p-limit';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

const schema = z.object({
  num: z.number().int().min(1),
  level: z.number().int().min(1),
});

type FormValues = z.infer<typeof schema>;

export function CharRank() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      num: 1,
      level: 130,
    },
    resolver: zodResolver(schema),
  });

  const genRankCharMutation = trpc.other.rank.genchar.useMutation();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    const { level, num } = data;

    const limit = pLimit(10);

    const list = Array.from({ length: num }).map(() => {
      return limit(async () => {
        try {
          await genRankCharMutation.mutateAsync({ level });
        } catch (error) {
          console.error(error);
        }
      });
    });

    await Promise.all(list);

    toast.success('生成完成，过会会刷新排行榜');
  };

  return (
    <Card>
      <CardHeader>角色排行</CardHeader>
      <CardBody>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <Input
            label="生成等级"
            isInvalid={!!errors?.level}
            errorMessage={errors?.level?.message}
            {...register(`level`, { valueAsNumber: true })}
          />
          <Input
            label="生成数量"
            isInvalid={!!errors?.num}
            errorMessage={errors?.num?.message}
            {...register(`num`, { valueAsNumber: true })}
          />

          <Button
            className="w-full"
            color="primary"
            type="submit"
            isLoading={isSubmitting}
          >
            保存设置
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
