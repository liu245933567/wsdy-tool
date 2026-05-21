import { rmSync } from 'node:fs';
import path from 'node:path';
import MagicString from 'magic-string';
import { defineConfig, Plugin } from 'vite';
import electron from 'vite-plugin-electron/simple';

import pkg from './package.json';

function shims(): Plugin {
  return {
    name: 'node-shims',
    renderChunk(code, chunk) {
      if (!chunk.fileName.endsWith('.js')) {
        return;
      }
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

export default defineConfig(({ command }) => {
  rmSync('dist-electron', { recursive: true, force: true });

  const isServe = command === 'serve';
  const isBuild = command === 'build';
  const sourcemap = isServe || !!process.env.VSCODE_DEBUG;

  return {
    plugins: [
      electron({
        main: {
          entry: 'electron/main/index.ts',
          onstart(args) {
            if (process.env.VSCODE_DEBUG) {
              console.log('[startup] Electron App');
            } else {
              args.startup();
            }
          },
          vite: {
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
            build: {
              sourcemap: sourcemap ? 'inline' : undefined,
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
      }),
    ],
    clearScreen: false,
  };
});
