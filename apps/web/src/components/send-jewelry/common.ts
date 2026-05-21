import type { SendJewelryItem } from '@wdt/schema';

export interface SendJewelryCommonProps {
  submitText?: string;
  hiddenTemplate?: boolean;
  mutationFn: (data: {
    jewelrys: SendJewelryItem[];
  }) => Promise<{ success: boolean; message?: string }>;
  onSendSuccess?: () => void;
}
