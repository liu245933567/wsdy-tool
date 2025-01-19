import type { SendJewelryItem } from '@wdt/schema';

export interface SendJewelryCommonProps {
  submitText?: string;
  hiddenTemplate?: boolean;
  mutationFn: (data: {
    jewelrys: SendJewelryItem[];
  }) => Promise<{ success: boolean; message?: string }>;
  onSendSuccess?: () => void;
  /**
   * 是否在 Drawer 中使用
   * // FIXME: Tabs 组件在 Drawer 中使用时，有 bug
   * https://github.com/heroui-inc/heroui/issues/4561
   */
  inDrawer?: boolean;
}
