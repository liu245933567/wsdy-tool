import type {
  NavigateOptions,
  ParsedLocation,
  ToOptions,
} from "@tanstack/react-router";
import { BasicNavigationHeader } from "@/components/basic-navigation-header";
import { useThemeNextUI } from "@/hooks";
import { trpcQueryUtils } from "@/trpc";
import { cn } from "@/utils";
import { Icon } from "@iconify/react";
import { NextUIProvider } from "@nextui-org/react";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  CatchBoundary,
  createRootRouteWithContext,
  Outlet,
  redirect,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import { ToastContainer } from "react-toastify";

const noAuth = (location: ParsedLocation) => {
  return (
    location.pathname === "/auth/login" || location.pathname === "/auth/reg"
  );
};

declare module "@react-types/shared" {
  interface RouterConfig {
    href: ToOptions["to"];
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
    try {
      const userInfo = await trpcQueryUtils.user.current.ensureData();

      context.userInfo = userInfo.info;
    } catch (error) {
      const { message } = error as Error;
      if (message.includes("当前还未注册用户")) {
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw redirect({ to: "/auth/reg" });
      } else {
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw redirect({ to: "/auth/login" });
      }
    }
  },
});

function RootComponent() {
  const router = useRouter();

  const location = useLocation();

  const hiddenTitleBar = noAuth(location);

  const { theme, setThemeMode } = useThemeNextUI();

  return (
    <NextUIProvider
      navigate={(to, options) => router.navigate({ to, ...options })}
      useHref={(to) => router.buildLocation({ to }).href}
    >
      <main className="flex min-h-screen flex-col">
        <BasicNavigationHeader
          className={cn(hiddenTitleBar && "hidden")}
          setThemeMode={setThemeMode}
          theme={theme}
        />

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
      {/* eslint-disable-next-line turbo/no-undeclared-env-vars */}
      {import.meta.env.DEV && (
        <>
          <TanStackRouterDevtools position="bottom-left" />
          <ReactQueryDevtools />
        </>
      )}
    </NextUIProvider>
  );
}
