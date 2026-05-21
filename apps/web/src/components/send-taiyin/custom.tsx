'use client';

import type { SubmitHandler } from 'react-hook-form';
import { ATTRIBUTE_ENUM, TAIYIN_ATTRIBUTE_ENUM } from '@/config';
import { Button, Input, Select, SelectItem } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { SendTaiyinItem } from '@wdt/schema';
import { cloneDeep } from 'lodash-es';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import type { SendCustomCommonProps } from '../send-common';
import { ControllerInput } from '../form';

type SendTaiyinFormValues = SendTaiyinItem & {
  templateName?: string;
};

const obj = {
  ...ATTRIBUTE_ENUM,
  ...TAIYIN_ATTRIBUTE_ENUM,
} as unknown as Readonly<Record<string, [null, string]>>;

const selectItems = Object.entries(obj)
  .map(([k, v]) => [k, v[1]] as [string, string])
  .reverse();

const defaultValues: SendTaiyinFormValues = {
  color: '金色',
  attributes: [
    {
      attribute: 340,
      value: 10,
    },
    {
      attribute: 341,
      value: 10,
    },
    {
      attribute: 342,
      value: 10,
    },
  ],
};

export const SendTaiyinCustom = ({
  onSaveTemplate,
  onSendSuccess,
  mutationFn,
  hiddenTemplate,
}: SendCustomCommonProps<SendTaiyinItem>) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SendTaiyinFormValues>({
    resolver: zodResolver(
      SendTaiyinItem.merge(z.object({ templateName: z.string() })),
    ),
    defaultValues: cloneDeep(defaultValues),
  });

  const { fields } = useFieldArray({
    control,
    name: 'attributes',
  });

  const onSubmit: SubmitHandler<SendTaiyinFormValues> = async (data) => {
    const { templateName, ...rest } = data;

    try {
      await mutationFn({
        records: [rest],
      });
      if (templateName) {
        onSaveTemplate?.({
          templateName,
          data: rest,
          deleteble: true,
        });
      }
      toast.success('太阴之气发送成功');
      onSendSuccess?.();
    } catch (e) {
      console.error(e);
      toast.error(`太阴之气发送失败: ${(e as Error).message}`);
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <Input label="邮件标题" className="hidden" {...register('color')} />

      {fields.map((item, index) => {
        return (
          <div key={item.id} className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name={`attributes.${index}.attribute`}
              render={({ field }) => {
                return (
                  <Select
                    placeholder="选择属性"
                    aria-labelledby="属性"
                    selectedKeys={[field.value.toString()]}
                    onSelectionChange={(value) => {
                      const val = [...value] as string[];

                      field.onChange(val[0] ? Number(val[0]) : null);
                    }}
                  >
                    {selectItems.map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </Select>
                );
              }}
            />
            <ControllerInput
              control={control}
              name={`attributes.${index}.value`}
              aria-labelledby="值"
              type="number"
            />
          </div>
        );
      })}
      <Input
        label="模板名称"
        placeholder="该名称作为唯一值，不可与之前添加的名称重复"
        isInvalid={!!errors.templateName}
        errorMessage={errors.templateName?.message}
        className={hiddenTemplate ? 'hidden' : ''}
        {...register('templateName')}
      />
      <Button type="submit" color="primary" isLoading={isSubmitting}>
        确认发送
      </Button>
    </form>
  );
};
