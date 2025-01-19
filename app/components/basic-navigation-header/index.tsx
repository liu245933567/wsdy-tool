'use client';

import React from 'react';
import {
  Button,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
  Tooltip,
} from '@heroui/react';
import { Icon } from '@iconify/react';

import { WdIcon } from './social';

import '@/routeTree.gen';

import { useIsElectron } from '@/hooks';
import { cn } from '@/utils';
import { Link, useLocation, useRouter } from '@tanstack/react-router';

import { ElectronCloseButton, ElectronMinimizeButton } from './close-button';

const NavButtons = () => {
  const isElectron = useIsElectron();

  const { history } = useRouter();

  if (!isElectron) return null;

  return (
    <div className="fixed left-4 top-3 flex items-center gap-2">
      <Button
        isIconOnly
        isDisabled={!history.canGoBack()}
        radius="full"
        variant="light"
        onPress={() => history.back()}
      >
        <Icon icon="ic:baseline-arrow-back" width={22} />
      </Button>
      <Button
        isIconOnly
        radius="full"
        variant="light"
        onPress={() => window.location.reload()}
      >
        <Icon icon="ic:twotone-refresh" width={22} />
      </Button>
    </div>
  );
};

const navList = [
  {
    href: '/dashboard',
    label: '管理面板',
  },
  // {
  //   href: "/etc",
  //   label: "ETC 修改",
  // },
  {
    href: '/tool',
    label: '小工具',
  },
  {
    href: '/about',
    label: '关于',
  },
  // {
  //   href: "/comment",
  //   label: "评论区",
  // },
] as const;

interface BasicNavigationHeaderProps {
  theme: 'light' | 'dark';
  className?: string;
  setThemeMode: (theme: 'light' | 'dark' | 'system') => void;
}

export const BasicNavigationHeader = ({
  theme,
  setThemeMode,
  className,
}: BasicNavigationHeaderProps) => {
  const isElectron = useIsElectron();

  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <Navbar
      isBordered
      className={cn('title-bar', className)}
      isMenuOpen={isMenuOpen}
      onMenuOpenChange={setIsMenuOpen}
    >
      <NavbarBrand>
        <NavButtons />
        <NavbarMenuToggle className="mr-2 h-6 sm:hidden" />
        <Link to="/" className="flex">
          <WdIcon size={22} />
          <p className="ml-1 hidden font-bold text-inherit md:block">WDT</p>
        </Link>
        <div id="out-nav"></div>
        <div id="out-nav-sub"></div>
      </NavbarBrand>
      <NavbarContent
        className="ml-4 hidden h-12 w-full max-w-fit gap-4 rounded-full bg-content2 px-4 sm:flex dark:bg-content1"
        justify="start"
      >
        {navList.map(({ href, label }) => {
          return (
            <NavbarItem key={href} isActive={location.href === href}>
              <Link className="flex gap-2 text-inherit" to={href}>
                {label}
              </Link>
            </NavbarItem>
          );
        })}
      </NavbarContent>
      <NavbarContent
        className="ml-auto flex h-12 max-w-fit items-center gap-0 rounded-full p-0 lg:bg-content2 lg:px-1 lg:dark:bg-content1"
        justify="end"
      >
        <NavbarItem className="hidden sm:flex">
          <Button
            isIconOnly
            radius="full"
            variant="light"
            onPress={() => {
              setThemeMode(theme === 'light' ? 'dark' : 'light');
            }}
          >
            <Icon
              className="text-default-500"
              icon={theme === 'dark' ? 'solar:sun-linear' : 'solar:moon-linear'}
              width={24}
            />
          </Button>
        </NavbarItem>
        <NavbarItem className="flex">
          <Button
            isIconOnly
            radius="full"
            variant="light"
            as={Link}
            to="/setting"
          >
            <Icon
              className="text-default-500"
              icon="solar:settings-linear"
              width={24}
            />
          </Button>
        </NavbarItem>

        <NavbarItem className={isElectron ? 'flex' : 'hidden'}>
          <Tooltip content="最小化">
            <ElectronMinimizeButton isIconOnly radius="full" variant="light">
              <Icon
                className="text-default-500"
                icon="solar:minimize-square-3-broken"
                width={22}
              />
            </ElectronMinimizeButton>
          </Tooltip>
        </NavbarItem>

        <NavbarItem className={isElectron ? 'flex' : 'hidden'}>
          <Tooltip content="退出应用">
            <ElectronCloseButton isIconOnly radius="full" variant="light">
              <Icon
                className="text-default-500"
                icon="tdesign:poweroff"
                width={24}
              />
            </ElectronCloseButton>
          </Tooltip>
        </NavbarItem>
      </NavbarContent>

      <NavbarMenu>
        {navList.map(({ href, label }) => {
          const isActive = location.href === href;

          return (
            <NavbarMenuItem key={href} isActive={isActive}>
              <Link
                className="w-full"
                aria-current={isActive ? 'page' : undefined}
                color={isActive ? 'primary' : 'foreground'}
                to={href}
                onClick={() => {
                  setIsMenuOpen(false);
                }}
              >
                {label}
              </Link>
            </NavbarMenuItem>
          );
        })}
      </NavbarMenu>
    </Navbar>
  );
};
