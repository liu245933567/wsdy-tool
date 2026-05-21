'use client';

import type { SendHorcruxItem } from '@wdt/schema';
import React from 'react';
import { Tab, Tabs } from '@heroui/react';

import type {
  SendTemplateActionRef,
  SendThingCommonProps,
} from '../send-common';
import { SendHorcruxCustom } from './horcrux-form';
import { SendHorcruxTemplate } from './horcrux-tpl';

export function SendHorcrux(props: SendThingCommonProps<SendHorcruxItem>) {
  const actionRef =
    React.useRef<SendTemplateActionRef<SendHorcruxItem>>(undefined);

  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendHorcruxCustom
          onSaveTemplate={(data) => {
            actionRef.current?.saveToHistory(data);
          }}
          {...props}
        />
      </Tab>
      <Tab key="templates" title="模板发放">
        <SendHorcruxTemplate actionRef={actionRef} {...props} />
      </Tab>
    </Tabs>
  );
}
