import type { InData } from '@/components/template-picker';

export interface SendThingCommonProps<T = object> {
  /**
   * 接口请求
   * @param data
   * @returns
   */
  mutationFn: (data: {
    records: T[];
  }) => Promise<{ success: boolean; message?: string }>;
  /**
   * 发送成功回调
   * @returns
   */
  onSendSuccess?: () => void;
  /**
   * 隐藏成功提示
   */
  hiddenSuccessToast?: boolean;
  renderSubmitButton?: (props: {
    isDisabled: boolean;
    isLoading: boolean;
  }) => React.ReactNode;
  submitButtonText?: string;
  hiddenTemplate?: boolean;
}

export type SendCustomCommonProps<T = object> = SendThingCommonProps<T> & {
  /**
   * 模板保存
   * @param data
   * @returns
   */
  onSaveTemplate?: (data: InData<T>) => void;
};

export interface SendTemplateActionRef<T = object> {
  saveToHistory: (data: InData<T>) => void;
}

export type SendTemplateCommonProps<T = object> = SendThingCommonProps<T> & {
  actionRef?: React.RefObject<SendTemplateActionRef<T> | undefined>;
  isGhost?: boolean;
};
