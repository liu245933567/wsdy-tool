'use client';

import React from 'react';
import { Tab, Tabs } from '@heroui/react';
import type { SendTaiyinItem } from '@wdt/schema';

import type {
  SendTemplateActionRef,
  SendThingCommonProps,
} from '../send-common';
import { SendTaiyinCustom } from './custom';
import { TaiyinTemplate } from './template';

/**
 * 太阴之气发放
 * @param props
 * @returns
 */
export function SendTaiyin(props: SendThingCommonProps<SendTaiyinItem>) {
  const actionRef =
    React.useRef<SendTemplateActionRef<SendTaiyinItem>>(undefined);

  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendTaiyinCustom
          onSaveTemplate={(data) => {
            actionRef.current?.saveToHistory(data);
          }}
          {...props}
        />
      </Tab>
      <Tab key="templates" title="模板发放">
        <TaiyinTemplate actionRef={actionRef} {...props} />
      </Tab>
    </Tabs>
  );
}
