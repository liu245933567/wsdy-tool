import EventEmitter, { on } from 'node:events';
import type { TRPCRouterRecord } from '@trpc/server';
import { z } from 'zod';

import { protectedProcedure, publicProcedure } from '../trpc';

interface LogData {
  channel: string;
  index: number;
  log: string;
}

interface EventData {
  log: LogData[];
}

const ee = new EventEmitter<EventData>();

export const demoRouter = {
  foo: publicProcedure.mutation(() => {
    console.log('emitting log event');
    ee.emit('log', {
      channel: '1212121212ddddddddddddddddddddd',
      index: 1,
      log: '1212121212ddddddddddddddddddddd',
    });
    return {
      message: 'Hello, world!',
    };
  }),

  bar: protectedProcedure
    .input(z.object({ name: z.string() }))
    .mutation(({ input }) => {
      return {
        user: {
          id: '1',
          phone: '17866615243',
          name: '山有扶苏',
          avatar:
            'https://i0.hdslb.com/bfs/face/a5e0bf820f21f85639ab5b8cffe9deae89240b65.jpg@240w_240h_1c_1s_!web-avatar-nav.avif',
        },
        input,
      };
    }),
  randomNumber: publicProcedure.subscription(async function* (opts) {
    console.log('subscription started');
    for await (const [data] of on(ee, 'log', {
      // Passing the AbortSignal from the request automatically cancels the event emitter when the request is aborted
      signal: opts.signal,
    })) {
      console.log('data received:', data);
      const log = data as LogData;
      yield log;
    }
    console.log('subscription ended');
  }),
} satisfies TRPCRouterRecord;
