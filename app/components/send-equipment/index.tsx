'use client';

import type { SendEquipmentItem } from '@wdt/schema';
import React from 'react';
import { Tab, Tabs } from '@heroui/react';

import type {
  SendTemplateActionRef,
  SendThingCommonProps,
} from '../send-common';
import { SendEquipmentCustom } from './equipment-form';
import { SendEquipmentTemplate } from './equipment-tpl';

export function SendEquipment(props: SendThingCommonProps<SendEquipmentItem>) {
  const actionRef =
    React.useRef<SendTemplateActionRef<SendEquipmentItem>>(undefined);

  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendEquipmentCustom
          onSaveTemplate={(data) => {
            actionRef.current?.saveToHistory(data);
          }}
          {...props}
        />
      </Tab>
      <Tab key="templates" title="模板发放">
        <SendEquipmentTemplate actionRef={actionRef} {...props} />
      </Tab>
    </Tabs>
  );
}
