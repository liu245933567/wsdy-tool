'use client';

import type { QueryClient } from '@tanstack/react-query';
import type { AppRouter } from '@wdt/server';
import { isElectron } from '@/utils';
import { QueryClientProvider } from '@tanstack/react-query';
import {
  // httpBatchLink,
  splitLink,
  unstable_httpBatchStreamLink,
  unstable_httpSubscriptionLink,
} from '@trpc/client';
import { createTRPCQueryUtils, createTRPCReact } from '@trpc/react-query';
import SuperJSON from 'superjson';
import { ipcLink } from 'trpc-electron/renderer';

import { createQueryClient } from './query-client';

let clientQueryClientSingleton: QueryClient | undefined = undefined;

const getQueryClient = () => {
  if (typeof window === 'undefined') {
    // Server: always make a new query client
    return createQueryClient();
  } else {
    // Browser: use singleton pattern to keep the same query client
    return (clientQueryClientSingleton ??= createQueryClient());
  }
};

const queryClient = getQueryClient();

export const trpc = createTRPCReact<AppRouter>({});

export const trpcClient = trpc.createClient({
  links: [
    isElectron
      ? ipcLink({
          transformer: SuperJSON,
        })
      : splitLink({
          condition: (op) => op.type === 'subscription',
          true: unstable_httpSubscriptionLink({
            url: '/trpc',
            transformer: SuperJSON,
          }),
          false: unstable_httpBatchStreamLink({
            url: '/trpc',
            transformer: SuperJSON,
          }),
        }),
    // : httpBatchLink({
    //     url: "/trpc",
    //     transformer: SuperJSON,
    //   }),
  ],
});

export const trpcQueryUtils = createTRPCQueryUtils({
  queryClient,
  client: trpcClient,
});

export type TRPCQueryUtils = typeof trpcQueryUtils;

export function TRPCReactProvider(props: { children: React.ReactNode }) {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {props.children}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
