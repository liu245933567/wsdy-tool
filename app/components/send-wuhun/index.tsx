'use client';

import type { SendWuhunItem } from '@wdt/schema';
import React from 'react';
import { Tab, Tabs } from '@heroui/react';

import type {
  SendTemplateActionRef,
  SendThingCommonProps,
} from '../send-common';
import { SendWuhunCustom } from './custom';
import { SendWuhunTemplate } from './template';

export function SendWuhun(props: SendThingCommonProps<SendWuhunItem>) {
  const actionRef =
    React.useRef<SendTemplateActionRef<SendWuhunItem>>(undefined);

  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendWuhunCustom
          onSaveTemplate={(data) => {
            actionRef.current?.saveToHistory(data);
          }}
          {...props}
        />
      </Tab>
      <Tab key="templates" title="模板发放">
        <SendWuhunTemplate actionRef={actionRef} {...props} />
      </Tab>
    </Tabs>
  );
}
