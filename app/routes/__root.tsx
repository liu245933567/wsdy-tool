import type { NavigateOptions, ToOptions } from "@tanstack/react-router";
import { BasicNavigationHeader } from "@/components/basic-navigation-header";
import { useThemeNextUI } from "@/hooks";
import { Icon } from "@iconify/react";
import { NextUIProvider } from "@nextui-org/react";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  CatchBoundary,
  createRootRouteWithContext,
  Outlet,
  useRouter,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import { ToastContainer } from "react-toastify";

/* eslint-disable turbo/no-undeclared-env-vars */

declare module "@react-types/shared" {
  interface RouterConfig {
    href: ToOptions["to"];
    // routerOptions: NavigateOptions;
    routerOptions: Omit<NavigateOptions, keyof ToOptions>;
  }
}

export const Route = createRootRouteWithContext()({
  component: RootComponent,
});

function RootComponent() {
  const router = useRouter();

  const { theme, setThemeMode } = useThemeNextUI();

  return (
    <NextUIProvider
      navigate={(to, options) => router.navigate({ to, ...options })}
      useHref={(to) => router.buildLocation({ to }).href}
    >
      <main className="flex min-h-screen flex-col">
        <BasicNavigationHeader setThemeMode={setThemeMode} theme={theme} />

        <CatchBoundary
          getResetKey={() => "reset"}
          onCatch={(error) => console.error(error)}
          errorComponent={({ error }) => {
            return (
              <div className="flex min-h-80 flex-col items-center justify-center gap-4 p-4">
                <div>
                  <Icon icon="material-symbols:error-outline" width={64} />
                </div>
                <div>Error: {error.message}</div>
              </div>
            );
          }}
        >
          <Outlet />
        </CatchBoundary>
      </main>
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
      {import.meta.env.DEV && (
        <>
          <TanStackRouterDevtools position="bottom-left" />
          <ReactQueryDevtools />
        </>
      )}
    </NextUIProvider>
  );
}
