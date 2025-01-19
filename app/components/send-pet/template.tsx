import type { PetInfoPayloadSchema } from '@wdt/schema';
import { StoreKey } from '@/config';
import { cn } from '@/utils';
import { Button, Card, CardBody } from '@heroui/react';
import { Icon } from '@iconify/react';

import type { SendTemplateCommonProps } from '../send-common';
import { TemplatePiaker } from '../template-picker';

export const SendPetTemplate = ({
  mutationFn,
  onSendSuccess,
  actionRef,
}: SendTemplateCommonProps<PetInfoPayloadSchema>) => {
  return (
    <TemplatePiaker<PetInfoPayloadSchema>
      storgeKey={StoreKey.PetTemplate}
      mutationFn={(records) => mutationFn({ records })}
      onSendSuccess={onSendSuccess}
      actionRef={actionRef}
      classNames={{
        content: 'grid-cols-1',
      }}
      initTemplates={[
        {
          templateName: '满成长幻宠',
          data: {
            level: 1,
            species: '百年黑熊',
            category: 2,
            wuxue: 0,
            intimacy: 0,
            hpGrowth: 50,
            mpGrowth: 10,
            speedGrowth: 20,
            attackGrowth: 60,
            magicAttackGrowth: -30,
          },
        },
      ]}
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
                <div className="text-tiny text-foreground-400">
                  {JSON.stringify(data, null, 2)}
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
