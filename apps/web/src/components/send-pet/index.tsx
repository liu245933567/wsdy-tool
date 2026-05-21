'use client';

import React from 'react';
import { Tab, Tabs } from '@heroui/react';
import type { PetInfoPayloadSchema } from '@wdt/schema';

import type { SendTemplateActionRef, SendThingCommonProps } from '../send-common';
import { SendPetCustom } from './custom';
import { SendPetTemplate } from './template';

export function SendPet(props: SendThingCommonProps<PetInfoPayloadSchema>) {
  const actionRef =
    React.useRef<SendTemplateActionRef<PetInfoPayloadSchema>>(undefined);

  return (
    <Tabs size="sm" destroyInactiveTabPanel={false}>
      <Tab key="custom" title="自定义发放">
        <SendPetCustom
          onSaveTemplate={(data) => {
            actionRef.current?.saveToHistory(data);
          }}
          {...props}
        />
      </Tab>
      <Tab key="templates" title="模板发放">
        <SendPetTemplate actionRef={actionRef} {...props} />
      </Tab>
    </Tabs>
  );
}

export const EditPet = (
  props: SendThingCommonProps<PetInfoPayloadSchema> & {
    values: PetInfoPayloadSchema;
  },
) => {
  const actionRef =
    React.useRef<SendTemplateActionRef<PetInfoPayloadSchema>>(undefined);

  return (
    <>
      <SendPetCustom
        onSaveTemplate={(data) => {
          actionRef.current?.saveToHistory(data);
        }}
        submitText="保存修改"
        {...props}
      />
      <div className="hidden">
        <SendPetTemplate actionRef={actionRef} {...props} />
      </div>
    </>
  );
};
