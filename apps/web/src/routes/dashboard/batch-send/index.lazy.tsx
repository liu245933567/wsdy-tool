import { useState } from 'react';
import {
  RolesListPicker,
  RolesListPickerDrawer,
} from '@/biz-component/role-select/roles-list';
import SendInfo from '@/biz-component/send-info/send-info';
import { NavSubPortal } from '@/components/nav-portal';
import { createLazyFileRoute } from '@tanstack/react-router';

export const Route = createLazyFileRoute('/dashboard/batch-send/')({
  component: RouteComponent,
});

function RouteComponent() {
  const [selectGids, setSelectGids] = useState<string[]>([]);
  return (
    <div className="flex h-full gap-4">
      <div className="hidden h-full md:block">
        <RolesListPicker
          className="h-full w-80"
          selectGids={selectGids}
          onSelect={(gids) => {
            setSelectGids(gids);
          }}
        />
      </div>
      <NavSubPortal>
        <RolesListPickerDrawer
          buttonProps={{
            className: 'md:hidden',
          }}
          selectGids={selectGids}
          onSelect={(gids) => {
            setSelectGids(gids);
          }}
        />
      </NavSubPortal>
      <div className="flex-grow">
        <SendInfo
          selectGids={selectGids}
          onSelect={(gids) => {
            setSelectGids(gids);
          }}
        />
      </div>
    </div>
  );
}
