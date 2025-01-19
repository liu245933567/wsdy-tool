'use client';

import React, { useState } from 'react';
import { Button, ButtonGroup, Tab, Tabs } from '@heroui/react';

import type { SendJewelryCommonProps } from './common';
import type { JewelryTplActionRef } from './template';
import { SendJewelryCustom } from './custom';
import { JewelryAttrInfo, SendJewelryTemplate } from './template';

export { JewelryAttrInfo, SendJewelryCustom };

export function SendJewelry(props: SendJewelryCommonProps) {
  const actionRef = React.useRef<JewelryTplActionRef>(undefined);

  // FIXME: 该组件在 Drawer 中使用时，有 bug
  // https://github.com/heroui-inc/heroui/issues/4561
  const [activeTab, setActiveTab] = useState<'custom' | 'templates'>('custom');

  if (props.inDrawer) {
    return (
      <div>
        <div className="mb-4">
          <ButtonGroup size="sm">
            <Button onPress={() => setActiveTab('custom')}>自定义发放</Button>
            <Button onPress={() => setActiveTab('templates')}>模板发放</Button>
          </ButtonGroup>
        </div>
        {activeTab === 'custom' ? (
          <SendJewelryCustom
            onSaveTemplate={(data) => {
              actionRef.current?.saveToHistory(data);
            }}
            {...props}
          />
        ) : (
          <SendJewelryTemplate actionRef={actionRef} {...props} />
        )}
      </div>
    );
  }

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
