import type { QueryCustomMailListItemSchema } from '@wdt/schema';
import { useState } from 'react';
import { createLazyFileRoute } from '@tanstack/react-router';

import { CreateCustomMail } from './-component/create-custom-mail';
import { CustomMailTable } from './-component/custom-mail-table';

export const Route = createLazyFileRoute('/dashboard/custom-mail/')({
  component: RouteComponent,
});

function RouteComponent() {
  const [editingItem, setEditingItem] =
    useState<QueryCustomMailListItemSchema>();

  return (
    <div className="flex flex-col gap-4 md:flex-row">
      <div className="flex-grow">
        <CustomMailTable onEdit={setEditingItem} />
      </div>
      <div className="min-w-80">
        <CreateCustomMail
          values={editingItem}
          onCancel={() => setEditingItem(undefined)}
        />
      </div>
    </div>
  );
}
