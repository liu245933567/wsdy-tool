import path from 'node:path';
import { tanstackRouter  } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import viteCompression from 'vite-plugin-compression';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

import pkg from './package.json';

const polyfillsRoot = path.join(
  __dirname,
  'node_modules/vite-plugin-node-polyfills',
);

export const alias = {
  '@': path.join(__dirname, 'app'),
  'vite-plugin-node-polyfills/shims/buffer': path.join(
    polyfillsRoot,
    'shims/buffer',
  ),
  'vite-plugin-node-polyfills/shims/process': path.join(
    polyfillsRoot,
    'shims/process',
  ),
  'vite-plugin-node-polyfills/shims/global': path.join(
    polyfillsRoot,
    'shims/global',
  ),
};

export default defineConfig({
  resolve: {
    alias,
  },
  optimizeDeps: {
    include: [
      '@wdt/wd-utils',
      '@wdt/wd-content',
      '@wdt/wd-service',
      '@wdt/schema',
      '@wdt/dummy',
      '@wdt/server',
    ],
  },
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    nodePolyfills(),
    tanstackRouter ({ 
    }),
    react(),
    viteCompression({
      algorithm: 'brotliCompress',
      threshold: 40960,
    }),
  ],
  server: {
    port: 3000,
    host: '0.0.0.0',
    fs: {
      allow: ['../..'],
    },
    headers: {
      'Content-Security-Policy':
        "script-src 'self' 'unsafe-eval' 'unsafe-inline';",
    },
    proxy: {
      '/trpc': 'http://localhost:3001',
    },
  },
  clearScreen: false,
});
