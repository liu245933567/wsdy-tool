import { rmSync } from "node:fs";
import path from "node:path";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import electron from "vite-plugin-electron/simple";
import { nodePolyfills } from 'vite-plugin-node-polyfills'

import pkg from "./package.json";

export const alias = {
  "@": path.join(__dirname, "app"),
  "@wdt/server": path.join(__dirname, "server"),
  "@wdt/schema": path.join(__dirname, "libs/schema"),
  "@wdt/wd-service": path.join(__dirname, "libs/wdb"),
  "@wdt/wd-utils": path.join(__dirname, "libs/utils"),
  "@wdt/wd-content": path.join(__dirname, "libs/wcontent"),
  "@wdt/db": path.join(__dirname, "db"),
};

// https://vitejs.dev/config/
export default defineConfig(({ command }) => {
  rmSync("dist-electron", { recursive: true, force: true });

  const isServe = command === "serve";
  const isBuild = command === "build";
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
      TanStackRouterVite({
        routesDirectory: "app/routes",
        generatedRouteTree: "app/routeTree.gen.ts",
      }),
      react(),
      nodePolyfills(),
      process.env.ONLY_WEB
        ? undefined
        : electron({
            main: {
              // Shortcut of `build.lib.entry`
              entry: "electron/main/index.ts",
              onstart(args) {
                if (process.env.VSCODE_DEBUG) {
                  console.log(
                    /* For `.vscode/.debug.script.mjs` */ "[startup] Electron App",
                  );
                } else {
                  args.startup();
                }
              },
              vite: {
                resolve: {
                  alias,
                },
                build: {
                  sourcemap,
                  minify: isBuild,
                  outDir: "dist-electron/main",
                  rollupOptions: {
                    external: Object.keys(
                      "dependencies" in pkg ? pkg.dependencies : {},
                    ),
                  },
                },
              },
            },
            preload: {
              // Shortcut of `build.rollupOptions.input`.
              // Preload scripts may contain Web assets, so use the `build.rollupOptions.input` instead `build.lib.entry`.
              input: "electron/preload/index.ts",
              vite: {
                resolve: {
                  alias,
                },
                build: {
                  sourcemap: sourcemap ? "inline" : undefined, // #332
                  minify: isBuild,
                  outDir: "dist-electron/preload",
                  rollupOptions: {
                    external: Object.keys(
                      "dependencies" in pkg ? pkg.dependencies : {},
                    ),
                  },
                },
              },
            },
            // Ployfill the Electron and Node.js API for Renderer process.
            // If you want use Node.js in Renderer process, the `nodeIntegration` needs to be enabled in the Main process.
            // See 👉 https://github.com/electron-vite/vite-plugin-electron-renderer
            renderer: {},
          }),
    ],
    server: {
      ...serverConfig,
      proxy: {
        "/trpc": "http://localhost:3001",
      },
    },
    clearScreen: false,
  };
});
