import type {
  NavigateOptions,
  ParsedLocation,
  ToOptions,
} from '@tanstack/react-router';
import { BannerNotice } from '@/biz-component/notice';
import { ErrorPlaceholder } from '@/components';
import { BasicNavigationHeader } from '@/components/basic-navigation-header';
import { useHeroTheme } from '@/components/theme';
import { trpcQueryUtils } from '@/trpc';
import { cn } from '@heroui/react';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import {
  CatchBoundary,
  createRootRouteWithContext,
  Outlet,
  useLocation,
} from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { ToastContainer } from 'react-toastify';

const noAuth = (location: ParsedLocation) => {
  return (
    location.pathname === '/auth/login' || location.pathname === '/auth/reg'
  );
};

declare module '@react-types/shared' {
  interface RouterConfig {
    href: ToOptions['to'];
    // routerOptions: NavigateOptions;
    routerOptions: Omit<NavigateOptions, keyof ToOptions>;
  }
}

interface RouterContext {
  userInfo?: {
    userId: string;
    email: string;
  };
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
  async beforeLoad({ context, location }) {
    if (noAuth(location)) {
      return;
    }
    const userInfo = await trpcQueryUtils.user.current.ensureData();

    context.userInfo = userInfo.info;
  },
});

function RootComponent() {
  const location = useLocation();

  const hiddenTitleBar = noAuth(location);

  const { theme, setThemeMode } = useHeroTheme();

  return (
    <main className="flex h-screen flex-col">
      <BasicNavigationHeader
        className={cn(hiddenTitleBar && 'hidden')}
        setThemeMode={setThemeMode}
        theme={theme}
      />

      <CatchBoundary
        getResetKey={() => 'reset'}
        onCatch={(error) => console.error(error)}
        errorComponent={({ error }) => {
          return <ErrorPlaceholder error={error} />;
        }}
      >
        <Outlet />
        <ToastContainer
          theme={theme}
          autoClose={2000}
          // position="top-right"
          // hideProgressBar={false}
          // newestOnTop={false}
          // closeOnClick
          // rtl={false}
          // pauseOnFocusLoss
          // draggable
          // pauseOnHover
          // transition: Bounce,
        />
        <BannerNotice />
        {/* eslint-disable-next-line turbo/no-undeclared-env-vars */}
        {import.meta.env.DEV && (
          <>
            <TanStackRouterDevtools position="bottom-left" />
            <ReactQueryDevtools />
          </>
        )}
      </CatchBoundary>
    </main>
  );
}
