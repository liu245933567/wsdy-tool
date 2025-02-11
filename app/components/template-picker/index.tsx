import React from 'react';
import { cn } from '@/utils';
import { Button, Input } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';

import type { InData } from './useTemplates';
import { useTemplates } from './useTemplates';

export { useTemplates, type InData };

export interface TemplatePiakerActionRef<T = object> {
  saveToHistory: (data: InData<T>) => void;
}

interface TemplatePiakerProps<T = object> {
  storgeKey: string;
  initTemplates?: InData<T>[];
  mutationFn?: (
    records: T[],
  ) => Promise<{ success: boolean; message?: string }>;
  classNames?: {
    content?: string;
  };
  actionRef?: React.RefObject<TemplatePiakerActionRef<T> | undefined>;
  children: (
    record: InData<T>,
    props: {
      deleteHistory: (templateName: string) => void;
      toggleSelectTemplate: (templateName: string) => void;
      isSelected: boolean;
    },
  ) => React.JSX.Element;
  submitButtonText?: string;
  onSendSuccess?: () => void;
}

/**
 * 模板选择器
 * @param props
 * @returns
 */
export const TemplatePiaker = <T extends object>(
  props: TemplatePiakerProps<T>,
) => {
  const {
    initTemplates = [],
    mutationFn,
    classNames,
    actionRef,
    children,
    storgeKey,
    onSendSuccess,
    submitButtonText = '确认发放',
  } = props;

  const {
    clearSelectedTemplate,
    showTemplates,
    selectedTemplates,
    toggleSelectTemplate,
    addHistory,
    deleteHistory,
    toQueryTemplate,
  } = useTemplates<T>({
    storgeKey,
    initTemplates,
  });

  const { isPending, mutate } = useMutation({
    mutationFn,
    onSuccess: ({ message }) => {
      if (message !== 'silent') {
        toast.success(message ?? '发送成功');
      }
      onSendSuccess?.();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  React.useImperativeHandle(actionRef, () => ({
    saveToHistory: addHistory,
  }));

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          placeholder="模糊查询模板历史记录"
          onValueChange={toQueryTemplate}
          startContent={<Icon icon="mdi:magnify" />}
          isClearable
        />
        <Button
          color="primary"
          isDisabled={!selectedTemplates.length}
          isLoading={isPending}
          onPress={() => {
            mutate(
              selectedTemplates.map((items) => {
                return items.data;
              }),
            );
          }}
        >
          {submitButtonText}
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm">
          当前已选中 {selectedTemplates.length} 个模板
        </div>
        <Button
          color="primary"
          variant="light"
          onPress={() => {
            clearSelectedTemplate();
          }}
        >
          清空所选
        </Button>
      </div>

      <div
        className={cn(
          'grid grid-cols-3 gap-2 overflow-y-auto',
          classNames?.content,
        )}
      >
        {showTemplates.map((item) => {
          const isSelected = selectedTemplates.some(
            (i) => i.templateName === item.templateName,
          );

          return children(item, {
            deleteHistory,
            toggleSelectTemplate,
            isSelected,
          });
        })}
      </div>
    </div>
  );
};
