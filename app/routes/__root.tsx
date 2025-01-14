import { useThemeNextUI, type AuthContext } from "@/hooks";
import type { NavigateOptions, ToOptions } from "@tanstack/react-router";
import { BasicNavigationHeader } from "@/components/basic-navigation-header";
// import { trpcQueryUtils } from "@/trpc";
import { cn } from "@/utils";
import { NextUIProvider } from "@nextui-org/react";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ToastContainer } from "react-toastify";
import {
  createRootRouteWithContext,
  Outlet,
  useRouter,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
// import { useLocalStorageState } from "ahooks";

declare module "@react-types/shared" {
  interface RouterConfig {
    href: ToOptions["to"];
    routerOptions: Omit<NavigateOptions, keyof ToOptions>;
  }
}

export interface RouterAppContext {
  auth: AuthContext;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  // async beforeLoad() {
  //   const aaaaaa = await trpcQueryUtils.user.current.fetch();

  //   console.log(aaaaaa);
  // },
});

function RootComponent() {
  const router = useRouter();

  const { theme, setThemeMode } = useThemeNextUI();

  return (
    <NextUIProvider
      navigate={(to, options) => router.navigate({ to, ...options })}
      useHref={(to) => router.buildLocation({ to }).href}
    >
      <main className={cn("min-h-screen bg-background text-foreground")}>
        <BasicNavigationHeader setThemeMode={setThemeMode} theme={theme} />

        <div className="mx-auto max-w-7xl p-4">
          <Outlet />
        </div>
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
