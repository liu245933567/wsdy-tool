import type { SendTaiyinItem } from '@wdt/schema';
import { useRef } from 'react';
import { ATTRIBUTE_ENUM, StoreKey, TAIYIN_ATTRIBUTE_ENUM } from '@/config';
import { cn } from '@/utils';
import { Button, Card, CardBody } from '@heroui/react';
import { Icon } from '@iconify/react';

import type { SendTemplateCommonProps } from '../send-common';
import { TemplatePiaker } from '../template-picker';

export const TaiyinTemplate = ({
  mutationFn,
  onSendSuccess,
  actionRef,
}: SendTemplateCommonProps<SendTaiyinItem>) => {
  const attrMap = useRef({
    ...ATTRIBUTE_ENUM,
    ...TAIYIN_ATTRIBUTE_ENUM,
  } as unknown as Readonly<Record<string, [null, string]>>);

  return (
    <TemplatePiaker<SendTaiyinItem>
      storgeKey={StoreKey.TaiyinTemplate}
      mutationFn={(records) => mutationFn({ records })}
      onSendSuccess={onSendSuccess}
      actionRef={actionRef}
      classNames={{
        content: 'grid-cols-1',
      }}
    >
      {(item, { isSelected, toggleSelectTemplate, deleteHistory }) => {
        const { templateName, data, deleteble } = item;

        return (
          <Card
            key={templateName}
            className={cn(
              'box-border cursor-pointer border-1',
              isSelected ? 'border-primary' : 'border-transparent',
            )}
          >
            <CardBody
              onClick={() => {
                toggleSelectTemplate(templateName);
              }}
              className="flex flex-row items-center gap-4 p-2"
            >
              <div className="flex-grow">
                <div className="text-tiny text-inherit">{templateName}</div>
                <div className="flex gap-2">
                  {data.attributes.map(({ attribute, value }) => (
                    <div
                      key={attribute}
                      className="text-tiny text-default-500"
                    >{`${attrMap.current[attribute][1] || attribute}: ${value}`}</div>
                  ))}
                </div>
              </div>
              <div>
                <Button
                  isIconOnly
                  isDisabled={!deleteble}
                  size="sm"
                  className={cn({
                    hidden: !deleteble,
                  })}
                  onClick={() => {
                    deleteHistory(templateName);
                  }}
                >
                  <Icon icon="material-symbols:delete" width={22} />
                </Button>
              </div>
            </CardBody>
          </Card>
        );
      }}
    </TemplatePiaker>
  );
};
