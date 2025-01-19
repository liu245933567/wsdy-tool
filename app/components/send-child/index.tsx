import type { EditAddChildDataSchema } from '@wdt/schema';
import { Tab, Tabs } from '@heroui/react';

import type { SendThingCommonProps } from '../send-common';
import { SendChildCustom } from './custom';

export function SendChild(props: SendThingCommonProps<EditAddChildDataSchema>) {
  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendChildCustom {...props} />
      </Tab>
    </Tabs>
  );
}
