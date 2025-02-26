import { HeroUIProvider, Spinner, ToastProvider } from '@heroui/react';
import {
  createBrowserHistory,
  createHashHistory,
  createRouter as createTanStackRouter,
} from '@tanstack/react-router';

import { ErrorPlaceholder } from './components';
import { HeroThemeProvider } from './components/theme';
import { routeTree } from './routeTree.gen';
import { TRPCReactProvider } from './trpc';
import { isElectron } from './utils';

export function createRouter() {
  const router = createTanStackRouter({
    routeTree,
    defaultPreload: 'intent',
    defaultErrorComponent: ({ error }) => {
      return <ErrorPlaceholder error={error} />;
    },
    history: isElectron ? createHashHistory() : createBrowserHistory(),
    defaultPendingComponent: () => (
      <div className="flex h-full min-h-screen items-center justify-center text-2xl">
        <Spinner size="lg" />
      </div>
    ),
    Wrap: function WrapComponent({ children }) {
      return (
        <TRPCReactProvider>
          <HeroUIProvider
            navigate={(to, options) => router.navigate({ to, ...options })}
            useHref={(to) => router.buildLocation({ to }).href}
          >
            <HeroThemeProvider>
              <ToastProvider />
              {children}
            </HeroThemeProvider>
          </HeroUIProvider>
        </TRPCReactProvider>
      );
    },
  });

  return router;
}

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
