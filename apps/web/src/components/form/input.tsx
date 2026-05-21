'use client';

import type {
  CheckboxProps,
  InputProps,
  SelectProps,
  SharedSelection,
  SwitchProps,
  TextAreaProps,
} from '@heroui/react';
import type {
  ControllerFieldState,
  ControllerProps,
  ControllerRenderProps,
  FieldPath,
  FieldValues,
  PathValue,
  UseFormStateReturn,
} from 'react-hook-form';
import { useState } from 'react';
import { Input, Select } from '@heroui/react';
import { Icon } from '@iconify/react';
import { pick } from 'lodash-es';
import { Controller } from 'react-hook-form';

export const CtrlInputHidden = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: Omit<ControllerProps<TFieldValues, TName>, 'render'> & InputProps,
) => {
  const { control, name } = props;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value } }) => (
        <Input name={name} type="hidden" className="hidden" value={value} />
      )}
    />
  );
};

export const CtrlInputPassword = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: Omit<ControllerProps<TFieldValues, TName>, 'render'> & InputProps,
) => {
  const { control, name, ...rest } = props;

  const [isVisible, setIsVisible] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState }) => (
        <Input
          name={name}
          type={isVisible ? 'text' : 'password'}
          isInvalid={fieldState.invalid}
          errorMessage={fieldState.error?.message}
          value={value}
          onValueChange={(val) => {
            onChange(val);
          }}
          endContent={
            !value ? undefined : isVisible ? (
              <Icon
                className="cursor-pointer"
                icon="mdi:eye-off"
                onClick={() => setIsVisible(false)}
              />
            ) : (
              <Icon
                className="cursor-pointer"
                icon="mdi:eye"
                onClick={() => setIsVisible(true)}
              />
            )
          }
          {...rest}
        />
      )}
    />
  );
};

export const ControllerInput = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: Omit<ControllerProps<TFieldValues, TName>, 'render'> &
    InputProps & {
      valueFormat?: (
        value: PathValue<TFieldValues, TName>,
      ) => PathValue<TFieldValues, TName>;
      changeFormat?: (
        value: PathValue<TFieldValues, TName>,
      ) => PathValue<TFieldValues, TName>;
    },
) => {
  const { control, name, type, valueFormat, changeFormat, ...rest } = props;

  const inputProps = pick(rest, [
    'labelPlacement',
    'isInvalid',
    'errorMessage',
    'label',
    'size',
    'className',
    'classNames',
    'placeholder',
    'endContent',
    'startContent',
    'aria-labelledby',
  ]);

  const formatValue = (value: PathValue<TFieldValues, TName>) => {
    if (value === undefined || value === null) {
      return value;
    }
    if (valueFormat) {
      return valueFormat(value);
    } else {
      return value;
    }
  };

  const formatChangeValue = (value: string) => {
    if (value === undefined || value === null) {
      return null;
    }

    if (type === 'number' && value === '') {
      return null;
    }

    let val = type === 'number' ? Number(value) : value;

    if (changeFormat) {
      val = changeFormat(val as PathValue<TFieldValues, TName>);
    }
    return val;
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState }) => (
        <Input
          name={name}
          type={type}
          isInvalid={fieldState.invalid}
          errorMessage={fieldState.error?.message}
          value={formatValue(value)}
          onValueChange={(val) => {
            onChange(formatChangeValue(val));
          }}
          {...inputProps}
        />
      )}
    />
  );
};

export const registerSelectSingleNumebrProps = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  field,
  fieldState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  formState: UseFormStateReturn<TFieldValues>;
}): Omit<SelectProps, 'children'> => {
  return {
    isInvalid: fieldState.invalid,
    selectionMode: 'single',
    selectedKeys:
      field.value === undefined || field.value === null
        ? undefined
        : [field.value.toString()],
    onSelectionChange(keys) {
      const val = [...keys][0];

      field.onChange(
        val === undefined || val === null ? undefined : Number(val),
      );
    },
  };
};

export const registerInputProps = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  // formState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  formState: UseFormStateReturn<TFieldValues>;
}): InputProps => {
  return {
    isInvalid: fieldState.invalid,
    value: field.value,
    onValueChange: (val) => {
      field.onChange(val);
    },
  };
};

export const registerTextAreaProps = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  // formState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  formState: UseFormStateReturn<TFieldValues>;
}): TextAreaProps => {
  return {
    isInvalid: fieldState.invalid,
    value: field.value,
    onValueChange: (val) => {
      field.onChange(val);
    },
  };
};

export const registerInputNumberProps = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  // formState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  formState: UseFormStateReturn<TFieldValues>;
}): InputProps => {
  return {
    type: 'number',
    isInvalid: fieldState.invalid,
    value:
      field.value !== undefined && field.value !== null
        ? field.value.toString()
        : '',
    onValueChange: (val) => {
      if (val === '' || val === undefined) {
        field.onChange(undefined);
        return;
      }
      field.onChange(Number(val));
    },
  };
};

export const registerCheckboxProps = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  field,
  fieldState,
  // formState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  formState: UseFormStateReturn<TFieldValues>;
}): CheckboxProps => {
  return {
    isInvalid: fieldState.invalid,
    isSelected: field.value,
    onValueChange: (val) => {
      field.onChange(val);
    },
  };
};

export const registerSwitchProps = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  field,
  // fieldState,
  // formState,
}: {
  field: ControllerRenderProps<TFieldValues, TName>;
  fieldState: ControllerFieldState;
  formState: UseFormStateReturn<TFieldValues>;
}): SwitchProps => {
  return {
    isSelected: field.value,
    onValueChange: (val) => {
      field.onChange(val);
    },
  };
};

export const ControllerSelect = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  Item extends object = object,
>(
  props: Omit<ControllerProps<TFieldValues, TName>, 'render'> &
    SelectProps<Item> & {
      type?: 'number' | 'text';
    },
) => {
  const { control, name, type, ...rest } = props;

  const selectProps = pick(rest, [
    'items',
    'labelPlacement',
    'isInvalid',
    'errorMessage',
    'label',
    'size',
    'children',
    'selectionMode',
    'className',
    'classNames',
    'placeholder',
    'endContent',
    'startContent',
    'aria-labelledby',
  ]);

  const formatValue = (value: PathValue<TFieldValues, TName>) => {
    if (value === undefined || value === null) {
      return undefined;
    }
    if (type === 'number') {
      if (selectProps.selectionMode === 'multiple') {
        return (value as number[]).map((i) => i.toString());
      } else {
        return (value as number).toString();
      }
    }

    if (selectProps.selectionMode === 'multiple') {
      return value;
    }

    return [value];
  };

  const formatChangeValue = (value: SharedSelection) => {
    const val = [...value] as string[];

    if (type === 'number') {
      if (selectProps.selectionMode === 'multiple') {
        return val.map(Number);
      } else {
        return Number(val);
      }
    }
    if (selectProps.selectionMode === 'multiple') {
      return val;
    }

    return val[0];
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        return (
          <Select
            selectedKeys={formatValue(value)}
            onSelectionChange={(v) => {
              onChange(formatChangeValue(v));
            }}
            {...selectProps}
          />
        );
      }}
    />
  );
};
