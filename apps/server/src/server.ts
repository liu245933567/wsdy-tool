import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';
import type { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import cookie from '@fastify/cookie';
import fastifyStatic from '@fastify/static';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { eq } from '@wdt/db';
import { createDb } from '@wdt/db/client';
import { AppConfig } from '@wdt/db/schema';
import { DummyCluster } from '@wdt/dummy';
import { genRandomString, getMonorepoRoot } from '@wdt/wd-utils';
import fastify from 'fastify';
import pino from 'pino';

import { appRouter } from './';

const logger = pino(
  // eslint-disable-next-line turbo/no-undeclared-env-vars
  process.env.NODE_ENV !== 'development'
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            singleLine: true,
          },
        },
      },
);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const monorepoRoot = getMonorepoRoot(__dirname);

const { db, runMigrate } = createDb(
  path.join(monorepoRoot, 'data/wdt.sqlite'),
  path.join(monorepoRoot, 'migrations'),
);

const dummyCluster = new DummyCluster({
  tmxDir: path.join(monorepoRoot, 'tmx'),
  logger,
  genCharName(_data) {
    return {
      new_name: genRandomString(5),
    };
  },
});

const createTRPCContext = ({ req, res }: CreateFastifyContextOptions) => {
  const authorization = req.cookies.authorization;

  return {
    req,
    res,
    db,
    logger: req.log,
    authorization,
    dummyCluster,
  };
};

const getStaticPath = (dev: boolean) => {
  const staticPath = path.join(monorepoRoot, 'apps/web/dist');

  // 判断该文件夹是否存在, 如果不存在就新建一个，并且初始化一个 index.html
  if (!fs.existsSync(staticPath) && !dev) {
    fs.mkdirSync(staticPath, { recursive: true });
    fs.writeFileSync(
      path.join(staticPath, 'index.html'),
      `<!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8" />
            <title>Hello World!</title>
          </head>
          <body>
            <h1>山有扶苏</h1>
          </body>
        </html>`,
    );
  }

  return staticPath;
};

export interface ServerOptions {
  dev?: boolean;
  port?: number;
  prefix?: string;
}

export function createServer(opts: ServerOptions) {
  const dev = opts.dev ?? true;
  const port = opts.port ?? 3000;
  const prefix = opts.prefix ?? '/trpc';
  const server = fastify({
    logger: !dev
      ? {}
      : {
          transport: {
            target: 'pino-pretty',
            options: {
              singleLine: true,
            },
          },
        },
  });

  void server.register(fastifyTRPCPlugin, {
    prefix,
    trpcOptions: { router: appRouter, createContext: createTRPCContext },
  });

  void server.register(cookie);

  if (!dev) {
    void server.register(fastifyStatic, {
      root: getStaticPath(dev),
      serve: true,
      preCompressed: true,
      etag: true, // 启用 ETag
      maxAge: '7d', // 缓存时间
      cacheControl: true, // 启用缓存控制
      immutable: true, // 标记资源为不可变
      prefix: '/',
    });

    server.setNotFoundHandler((_, reply) => {
      return reply.sendFile('index.html');
    });
  }

  const stop = async () => {
    await server.close();
  };

  const start = async () => {
    try {
      await runMigrate();
      const tar = await db.query.AppConfig.findFirst({
        where: eq(AppConfig.name, 'DUMMY_CONFIG'),
      });

      if (tar?.value) {
        dummyCluster.setDummyConfig(JSON.parse(tar.value));
      }
      await server.listen({ port, host: !dev ? '0.0.0.0' : undefined });
      console.log(`Server is listening on port ${port}`);
    } catch (err) {
      server.log.error(err);
      process.exit(1);
    }
  };

  return { server, start, stop };
}

const server = createServer({
  // eslint-disable-next-line turbo/no-undeclared-env-vars
  dev: process.env.NODE_ENV === 'development',
  port: 3001,
  prefix: '/trpc',
});

void server.start();
