import { Spinner } from "@nextui-org/react";
import {
  createBrowserHistory,
  createHashHistory,
  createRouter as createTanStackRouter,
} from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen";
import { TRPCReactProvider } from "./trpc";
import { isElectron } from "./utils";

export function createRouter() {
  const router = createTanStackRouter({
    routeTree,
    defaultPreload: "intent",
    history: isElectron ? createHashHistory() : createBrowserHistory(),
    context: {
      auth: undefined!,
    },
    defaultPendingComponent: () => (
      <div className="flex h-full min-h-96 items-center justify-center text-2xl">
        <Spinner size="lg" />
      </div>
    ),
    Wrap: function WrapComponent({ children }) {
      return <TRPCReactProvider>{children}</TRPCReactProvider>;
    },
  });

  return router;
}

// Register the router instance for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
