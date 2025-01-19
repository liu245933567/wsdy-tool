import type { ListboxItemProps } from '@heroui/react';
import { useMemo, useState } from 'react';
import { EditBaggage } from '@/biz-component/edit-baggage';
import { cn } from '@/utils';
import { Divider, Listbox, ListboxItem } from '@heroui/react';
import { Icon } from '@iconify/react/dist/iconify.js';
import { createFileRoute, Outlet, useLocation } from '@tanstack/react-router';
import { useMediaQuery } from 'usehooks-ts';

export const Route = createFileRoute('/role/$gid/baggage')({
  component: RouteComponent,
});

enum ActivePageIndex {
  Nav,
  Action,
}

function RouteComponent() {
  const isMobile = useMediaQuery('(max-width: 768px)');

  const { pathname } = useLocation();

  const { gid } = Route.useParams();

  const [activePageIndex, setActivePageIndex] = useState<ActivePageIndex>(
    ActivePageIndex.Nav,
  );

  const tabs = useMemo<ListboxItemProps[]>(() => {
    return [
      {
        href: '/role/$gid/baggage/send-jewelry',
        title: '发送首饰',
      },
      {
        href: '/role/$gid/baggage/send-equipment',
        title: '发送装备',
      },
      {
        href: '/role/$gid/baggage/send-horcrux',
        title: '发送魂器',
      },
      {
        href: '/role/$gid/baggage/content-editor',
        title: 'Content 编辑',
      },
    ];
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div
        className={cn({
          hidden: isMobile && activePageIndex !== ActivePageIndex.Nav,
        })}
      >
        <div className="mb-4 rounded-small border-small border-default-200 px-1 py-2 dark:border-default-100">
          <Listbox
            aria-label="Actions"
            selectionMode="single"
            hideSelectedIcon
            selectedKeys={[pathname.replace(gid, '$gid')]}
            itemClasses={{
              base: cn({
                'data-[selected=true]:bg-default-100': !isMobile,
              }),
              title: cn('text-small font-medium text-default-500', {
                'group-data-[selected=true]:text-foreground': !isMobile,
              }),
            }}
          >
            {tabs.map((item) => {
              return (
                <ListboxItem
                  key={item.href}
                  href={item.href}
                  onPress={() => {
                    setActivePageIndex(ActivePageIndex.Action);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>{item.title}</div>
                    <Icon icon="weui:arrow-filled" width={8} />
                  </div>
                </ListboxItem>
              );
            })}
          </Listbox>
        </div>

        <EditBaggage gid={gid} />
      </div>
      <div
        className={cn('xl:col-span-2', {
          hidden: isMobile && activePageIndex !== ActivePageIndex.Action,
        })}
      >
        <nav
          className={cn('grid grid-cols-3', {
            hidden: !isMobile,
          })}
          onClick={() => {
            setActivePageIndex(ActivePageIndex.Nav);
          }}
        >
          <div className="flex items-center">
            <Icon icon="akar-icons:arrow-left" width={18} />
          </div>
          <div className="flex items-center justify-center text-medium">
            {tabs.find((item) => item.href === pathname)?.title ?? '操作'}
          </div>
        </nav>
        <Divider
          className={cn('my-4', {
            hidden: !isMobile,
          })}
        />
        <Outlet />
      </div>
    </div>
  );
}
