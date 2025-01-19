'use client';

import type { SubmitHandler } from 'react-hook-form';
import { CLAZZ, COMPREHENSION, GENDER, PERSONALITY } from '@/config';
import { Button, Checkbox, Input, Select, SelectItem } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { EditAddChildDataSchema } from '@wdt/schema';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import type { SendCustomCommonProps } from '../send-common';
import {
  registerCheckboxProps,
  registerInputNumberProps,
  registerInputProps,
  registerSelectSingleNumebrProps,
} from '../form';

const Schema = EditAddChildDataSchema.merge(
  z.object({
    templateName: z.string().optional(),
    withToys: z.boolean().optional(),
  }),
);

type FormValue = z.infer<typeof Schema>;

export const SendChildCustom = ({
  onSaveTemplate,
  onSendSuccess,
  mutationFn,
  submitText = '确认发放',
  values,
}: SendCustomCommonProps<FormValue> & {
  submitText?: string;
  values?: FormValue;
}) => {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValue>({
    resolver: zodResolver(Schema),
    defaultValues: {
      speedShape: 100,
      manaShape: 100,
      lifeShape: 100,
      magShape: 100,
      phyShape: 100,
      ascension: 1,
      xinfacanjuan: 100,
      daofacanjuan: 100,
      clazz: 1,
      intimacy: 100,
      comprehension: 5,
      personality: 1,
      expool: 2000000000,
      childName: '小娃娃',
      gender: 1,
      withToys: true,
    },
    values,
  });

  const onSubmit: SubmitHandler<FormValue> = async (data) => {
    const { templateName, ...rest } = data;

    const { phyShape, magShape, withToys } = data;

    if (withToys) {
      rest.toys = [
        {
          toyName: phyShape > magShape ? '陀螺（金色）' : '弹弓（金色）',
          toyValue: 100000,
        },
        {
          toyName: '蹴球（金色）',
          toyValue: 100000,
        },
        {
          toyName: '毽子（金色）',
          toyValue: 100000,
        },
      ];
    }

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
      toast.success('操作成功');
      onSendSuccess?.();
    } catch (error) {
      toast.error((error as Error).message || '操作失败');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4">
      <Controller
        name="gender"
        control={control}
        defaultValue={2}
        render={(rendProps) => {
          return (
            <Select
              size="sm"
              label="性别"
              {...registerSelectSingleNumebrProps(rendProps)}
            >
              {Object.entries(GENDER).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value}
                </SelectItem>
              ))}
            </Select>
          );
        }}
      />
      <Controller
        name="clazz"
        control={control}
        render={(rendProps) => {
          return (
            <Select
              size="sm"
              label="门派"
              {...registerSelectSingleNumebrProps(rendProps)}
            >
              {Object.entries(CLAZZ).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value}
                </SelectItem>
              ))}
            </Select>
          );
        }}
      />
      <Controller
        name="comprehension"
        control={control}
        render={(rendProps) => {
          return (
            <Select
              size="sm"
              label="悟性"
              {...registerSelectSingleNumebrProps(rendProps)}
            >
              {Object.entries(COMPREHENSION).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value}
                </SelectItem>
              ))}
            </Select>
          );
        }}
      />{' '}
      <Controller
        name="personality"
        control={control}
        render={(rendProps) => {
          return (
            <Select
              size="sm"
              label="性格"
              {...registerSelectSingleNumebrProps(rendProps)}
            >
              {Object.entries(PERSONALITY).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value}
                </SelectItem>
              ))}
            </Select>
          );
        }}
      />
      <Controller
        name="intimacy"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="亲密度"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />{' '}
      <Controller
        name="daofacanjuan"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="道法残卷"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />
      <Controller
        name="xinfacanjuan"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="心法残卷"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />{' '}
      <Controller
        name="expool"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="成长金库"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />{' '}
      <Controller
        name="childName"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="娃娃名称"
              {...registerInputProps(rendProps)}
            />
          );
        }}
      />
      <Controller
        name="lifeShape"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="血量成长"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />
      <Controller
        name="manaShape"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="法力成长"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />
      <Controller
        name="speedShape"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="速度成长"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />
      <Controller
        name="phyShape"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="物攻成长"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />
      <Controller
        name="magShape"
        control={control}
        render={(rendProps) => {
          return (
            <Input
              size="sm"
              label="法攻成长"
              {...registerInputNumberProps(rendProps)}
            />
          );
        }}
      />
      <div className="col-span-2 flex gap-4">
        <Controller
          name="ascension"
          control={control}
          render={({ field: { value, onChange }, fieldState }) => {
            return (
              <Checkbox
                isInvalid={fieldState.invalid}
                isSelected={value === 1}
                onValueChange={(val) => {
                  onChange(val ? 1 : undefined);
                }}
              >
                飞升
              </Checkbox>
            );
          }}
        />
        <Controller
          name="withToys"
          control={control}
          render={(rendProps) => {
            return (
              <Checkbox {...registerCheckboxProps(rendProps)}>玩具</Checkbox>
            );
          }}
        />
      </div>
      <Controller
        control={control}
        name="templateName"
        render={(renderProps) => {
          return (
            <Input
              isDisabled
              className="col-span-2"
              label="保存模板名称"
              placeholder="填写后会自动保存为模板"
              {...registerInputProps(renderProps)}
            />
          );
        }}
      />
      <Button
        type="submit"
        color="primary"
        className="col-span-2"
        isLoading={isSubmitting}
      >
        {submitText}
      </Button>
    </form>
  );
};
