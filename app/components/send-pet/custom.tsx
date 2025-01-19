'use client';

import { PET_TYPE } from '@/config';
import {
  Button,
  Checkbox,
  Divider,
  Input,
  Select,
  SelectItem,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@iconify/react';
import { PetInfoPayloadSchema } from '@wdt/schema';
import type {
  SubmitHandler} from 'react-hook-form';
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import {
  registerCheckboxProps,
  registerInputNumberProps,
  registerInputProps,
} from '../form';
import type { SendCustomCommonProps } from '../send-common';

const Schema = PetInfoPayloadSchema.merge(
  z.object({
    templateName: z.string().optional(),
  }),
).refine(
  (data) => {
    if ((data.category === 81 || data.category === 82) && !data.abilityLevel) {
      return false;
    }
    return true;
  },
  {
    message: '请填写精怪能力阶位',
    path: ['abilityLevel'],
  },
);

type FormValue = z.infer<typeof Schema>;

export const SendPetCustom = ({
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
    setValue,
    formState: { isSubmitting, errors },
  } = useForm<FormValue>({
    resolver: zodResolver(Schema),
    values,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'skills',
  });

  const onSubmit: SubmitHandler<FormValue> = async (data) => {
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
      toast.success('操作成功');
      onSendSuccess?.();
    } catch (error) {
      toast.error((error as Error).message || '操作失败');
    }
  };

  const category = useWatch({ control, name: 'category' });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-12 gap-2">
        <Controller
          name="category"
          control={control}
          defaultValue={2}
          render={({ field: { value, onChange } }) => {
            return (
              <Select
                size="sm"
                label="类型"
                isDisabled={Boolean(values)}
                className="col-span-4"
                isInvalid={Boolean(errors.category)}
                selectedKeys={[value.toString()]}
                onSelectionChange={(value) => {
                  setValue('abilityLevel', undefined);
                  onChange(Number([...value][0]));
                }}
              >
                {Object.entries(PET_TYPE).map(([key, value]) => (
                  <SelectItem key={key} value={key}>
                    {value}
                  </SelectItem>
                ))}
              </Select>
            );
          }}
        />
        <Controller
          name="species"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="宠物"
                isReadOnly={Boolean(values)}
                className="col-span-8"
                {...registerInputProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="level"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="等级"
                className="col-span-4"
                {...registerInputNumberProps(rendProps)}
              />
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
                label="亲密"
                className="col-span-4"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="wuxue"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="武学"
                className="col-span-4"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="abilityLevel"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                isDisabled={category !== 81 && category !== 82}
                label="精怪能力阶位"
                className="col-span-4"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <div className="col-span-8 flex gap-4">
          <Controller
            name="dianhuaed"
            control={control}
            render={(rendProps) => {
              return (
                <Checkbox {...registerCheckboxProps(rendProps)}>点化</Checkbox>
              );
            }}
          />
          <Controller
            name="yvhuaed"
            control={control}
            render={(rendProps) => {
              return (
                <Checkbox {...registerCheckboxProps(rendProps)}>羽化</Checkbox>
              );
            }}
          />
          <Controller
            name="feishenged"
            control={control}
            render={(rendProps) => {
              return (
                <Checkbox {...registerCheckboxProps(rendProps)}>飞升</Checkbox>
              );
            }}
          />
        </div>

        <Controller
          name="hpGrowth"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="血量成长"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="hphuanhuaCount"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="血量幻化次数"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="mpGrowth"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="法力成长"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="mphuanhuaCount"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="法力幻化次数"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="speedGrowth"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="速度成长"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="speedhuanhuaCount"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="速度幻化次数"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="attackGrowth"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="物攻成长"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="attackhuanhuaCount"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="物攻幻化次数"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="magicAttackGrowth"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="法攻成长"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="magicAttackhuanhuaCount"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="法攻幻化次数"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
        <Controller
          name="strengthen"
          control={control}
          render={(rendProps) => {
            return (
              <Input
                size="sm"
                label="强化等级"
                className="col-span-6"
                {...registerInputNumberProps(rendProps)}
              />
            );
          }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Divider />
        {fields.map((item, index) => {
          return (
            <div key={item.id} className="flex gap-4">
              <Controller
                control={control}
                name={`skills.${index}.skillName`}
                render={(renderProps) => {
                  return (
                    <Input
                      labelPlacement="outside-left"
                      label={`技能 ${index + 1}`}
                      classNames={{
                        label: 'w-24',
                      }}
                      {...registerInputProps(renderProps)}
                    />
                  );
                }}
              />
              <Controller
                control={control}
                name={`skills.${index}.skillLevel`}
                render={(renderProps) => {
                  return (
                    <Input
                      className="w-40"
                      placeholder="技能等级"
                      {...registerInputNumberProps(renderProps)}
                    />
                  );
                }}
              />
              <Button isIconOnly variant="light">
                <Icon
                  icon="carbon:subtract-filled"
                  width={24}
                  color="red"
                  onClick={() => {
                    remove(index);
                  }}
                />
              </Button>
            </div>
          );
        })}
        <Button
          onClick={() => {
            append({ skillName: '', skillLevel: 1 });
          }}
        >
          添加技能
        </Button>
      </div>

      <div>
        <Controller
          control={control}
          name="templateName"
          render={(renderProps) => {
            return (
              <Input
                label="保存模板名称"
                placeholder="填写后会自动保存为模板"
                {...registerInputProps(renderProps)}
              />
            );
          }}
        />
      </div>
      <Button
        type="submit"
        color="primary"
        className="w-full"
        isLoading={isSubmitting}
      >
        {submitText}
      </Button>
    </form>
  );
};
