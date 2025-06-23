import { rmSync } from 'node:fs';
import path from 'node:path';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import MagicString from 'magic-string';
import { defineConfig, Plugin } from 'vite';
import viteCompression from 'vite-plugin-compression';
import electron from 'vite-plugin-electron/simple';
import { nodePolyfills } from 'vite-plugin-node-polyfills';
import tailwindcss from "@tailwindcss/vite"

import pkg from './package.json';

export const alias = {
  '@': path.join(__dirname, 'app'),
  '@wdt/server': path.join(__dirname, 'server'),
  '@wdt/schema': path.join(__dirname, 'libs/schema'),
  '@wdt/wd-service': path.join(__dirname, 'libs/wdb'),
  '@wdt/wd-utils': path.join(__dirname, 'libs/utils'),
  '@wdt/wd-content': path.join(__dirname, 'libs/wcontent'),
  '@wdt/dummy': path.join(__dirname, 'libs/dummy'),
  '@wdt/db': path.join(__dirname, 'db'),
};

function shims(): Plugin {
  return {
    name: 'node-shims',
    renderChunk(code, chunk) {
      if (!chunk.fileName.endsWith('.js')) {
        return;
      }
      // console.log('transform', chunk.fileName)
      const s = new MagicString(code);
      s.prepend(`
import __path from 'path'
import { fileURLToPath as __fileURLToPath } from 'url'
import { createRequire as __createRequire } from 'module'

const __getFilename = () => __fileURLToPath(import.meta.url)
const __getDirname = () => __path.dirname(__getFilename())
const __dirname = __getDirname()
const __filename = __getFilename()
const self = globalThis
const require = __createRequire(import.meta.url)
`);
      return {
        code: s.toString(),
        map: s.generateMap(),
      };
    },
    apply: 'build',
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ command }) => {
  rmSync('dist-electron', { recursive: true, force: true });

  const isServe = command === 'serve';
  const isBuild = command === 'build';
  const sourcemap = isServe || !!process.env.VSCODE_DEBUG;

  const serverConfig =
    (process.env.VSCODE_DEBUG &&
      (() => {
        const url = new URL(pkg.debug.env.VITE_DEV_SERVER_URL);
        return {
          host: url.hostname,
          port: +url.port,
        };
      })()) ||
    {};

  return {
    resolve: {
      alias,
    },
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    plugins: [
      nodePolyfills(),
      TanStackRouterVite({
        routesDirectory: 'app/routes',
        generatedRouteTree: 'app/routeTree.gen.ts',
      }),
      react(),
      tailwindcss(),
      process.env.ONLY_WEB
        ? viteCompression({
            algorithm: 'brotliCompress',
            threshold: 40960,
          })
        : electron({
            main: {
              entry: 'electron/main/index.ts',
              onstart(args) {
                if (process.env.VSCODE_DEBUG) {
                  console.log(
                    /* For `.vscode/.debug.script.mjs` */
                    '[startup] Electron App',
                  );
                } else {
                  args.startup();
                }
              },
              vite: {
                resolve: {
                  alias,
                },
                plugins: [shims()],
                build: {
                  sourcemap,
                  minify: isBuild ? 'terser' : false,
                  outDir: 'dist-electron/main',
                  lib: false,
                  commonjsOptions: {
                    ignoreDynamicRequires: true,
                  },
                  rollupOptions: {
                    external: Object.keys(
                      'dependencies' in pkg ? pkg.dependencies : {},
                    ),
                    input: 'electron/main/index.ts',
                    output: {
                      entryFileNames: '[name].js',
                    },
                  },
                },
              },
            },
            preload: {
              input: 'electron/preload/index.ts',
              vite: {
                resolve: {
                  alias,
                },
                build: {
                  sourcemap: sourcemap ? 'inline' : undefined, // #332
                  minify: isBuild,
                  outDir: 'dist-electron/preload',
                  rollupOptions: {
                    external: Object.keys(
                      'dependencies' in pkg ? pkg.dependencies : {},
                    ),
                  },
                },
              },
            },
            // Ployfill the Electron and Node.js API for Renderer process.
            // If you want use Node.js in Renderer process, the `nodeIntegration` needs to be enabled in the Main process.
            // See 👉 https://github.com/electron-vite/vite-plugin-electron-renderer
          }),
    ],
    server: {
      port: 3000,
      host: '0.0.0.0',
      ...serverConfig,
      headers: {
        'Content-Security-Policy':
          "script-src 'self' 'unsafe-eval' 'unsafe-inline';",
      },
      proxy: {
        '/trpc': 'http://localhost:3001',
      },
    },
    clearScreen: false,
  };
});
