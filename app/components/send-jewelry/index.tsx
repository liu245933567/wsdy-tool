'use client';

import { useRef } from 'react';
import { Tab, Tabs } from '@heroui/react';

import type { SendJewelryCommonProps } from './common';
import type { JewelryTplActionRef } from './template';
import { SendJewelryCustom } from './custom';
import { JewelryAttrInfo, SendJewelryTemplate } from './template';

export { JewelryAttrInfo, SendJewelryCustom };

export function SendJewelry(props: SendJewelryCommonProps) {
  const actionRef = useRef<JewelryTplActionRef>(undefined);

  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendJewelryCustom
          onSaveTemplate={(data) => {
            actionRef.current?.saveToHistory(data);
          }}
          {...props}
        />
      </Tab>
      <Tab key="templates" title="模板发放">
        <SendJewelryTemplate actionRef={actionRef} {...props} />
      </Tab>
    </Tabs>
  );
}
