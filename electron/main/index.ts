/* eslint-disable turbo/no-undeclared-env-vars */
import os from 'node:os';
import path from 'node:path';
import { eq } from '@wdt/db';
import { createDb } from '@wdt/db/client';
import { AppConfig } from '@wdt/db/schema';
import { DummyCluster } from '@wdt/dummy';
import { appRouter } from '@wdt/server';
import { genRandomString } from '@wdt/wd-utils';
import { app, BrowserWindow, ipcMain, Menu, shell, Tray } from 'electron';
import { createIPCHandler } from 'trpc-electron/main';

import { logger } from './logger';
import { update } from './update';

// The built directory structure
//
// ├─┬ dist-electron
// │ ├─┬ main
// │ │ └── index.js    > Electron-Main
// │ └─┬ preload
// │   └── index.mjs   > Preload-Scripts
// ├─┬ dist
// │ └── index.html    > Electron-Renderer
//
process.env.APP_ROOT = path.join(__dirname, '../..');

export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron');
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');
export const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;

export const DB_PATH = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'data/wdt.sqlite')
  : path.join(app.getPath('userData'), 'wdt.sqlite');

export const DB_MIGRATE_PATH = path.join(process.env.APP_ROOT, 'migrations');

const { db, runMigrate } = createDb(DB_PATH, DB_MIGRATE_PATH);

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST;

// Disable GPU Acceleration for Windows 7
if (os.release().startsWith('6.1')) app.disableHardwareAcceleration();

// Set application name for Windows 10+ notifications
if (process.platform === 'win32') app.setAppUserModelId(app.getName());

if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

let win: BrowserWindow | null = null;
const preload = path.join(__dirname, '../preload/index.mjs');
const indexHtml = path.join(RENDERER_DIST, 'index.html');

let tray: Tray | null = null;

const dummyCluster = new DummyCluster({
  tmxDir: path.join(__dirname, '../tmx'),
  debugOn: true,
  logger: logger,
  genCharName(_data) {
    return {
      new_name: genRandomString(5),
    };
  },
  genWorldChat() {
    return {
      time: Date.now(),
      content: '随便写的文案',
    };
  },
});

function createTrayIcon() {
  if (!tray) tray = new Tray(path.join(process.env.VITE_PUBLIC, 'favicon.ico'));

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示', click: () => win?.show() },
    {
      label: '退出',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setToolTip('山有扶苏 WDT');
  tray.setContextMenu(contextMenu);
  tray.on('click', () => win?.show());
}

function createWindow() {
  win = new BrowserWindow({
    width: 1500,
    height: 840,
    title: '山有扶苏 WDT',
    resizable: false,
    frame: false,
    icon: path.join(process.env.VITE_PUBLIC, 'favicon.ico'),
    webPreferences: {
      preload,
      devTools: process.env.NODE_ENV === 'development',
      // Warning: Enable nodeIntegration and disable contextIsolation is not secure in production
      // nodeIntegration: true,

      // Consider using contextBridge.exposeInMainWorld
      // Read more on https://www.electronjs.org/docs/latest/tutorial/context-isolation
      // contextIsolation: false,
    },
  });

  if (VITE_DEV_SERVER_URL) {
    // #298
    void win.loadURL(VITE_DEV_SERVER_URL);
    // Open devTool if the app is not packaged
    // win.webContents.openDevTools({
    //   mode: "detach",
    // });
  } else {
    void win.loadFile(indexHtml);
  }

  // Test actively push message to the Electron-Renderer
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', new Date().toLocaleString());
  });

  // Make all links open with the browser, not with the application
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:')) void shell.openExternal(url);
    return { action: 'deny' };
  });

  createIPCHandler({
    router: appRouter,
    windows: [win],
    // eslint-disable-next-line @typescript-eslint/require-await
    async createContext() {
      return {
        db,
        runMigrate,
        dummyCluster,
      };
    },
  });

  // Auto update
  update(win);
}

void app.whenReady().then(async () => {
  await runMigrate();
  const tar = await db.query.AppConfig.findFirst({
    where: eq(AppConfig.name, 'DUMMY_CONFIG'),
  });

  if (tar?.value) {
    dummyCluster.setDummyConfig(JSON.parse(tar.value));
  }
  createWindow();
  createTrayIcon();
});

app.on('window-all-closed', () => {
  win = null;
  if (process.platform !== 'darwin') app.quit();
});

app.on('second-instance', () => {
  if (win) {
    // Focus on the main window if the user tried to open another
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

app.on('activate', () => {
  const allWindows = BrowserWindow.getAllWindows();
  if (allWindows.length) {
    allWindows[0].focus();
  } else {
    createWindow();
  }
});

// New window example arg: new windows url
ipcMain.handle('open-win', (_, arg) => {
  const childWindow = new BrowserWindow({
    webPreferences: {
      preload,
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  if (VITE_DEV_SERVER_URL) {
    void childWindow.loadURL(`${VITE_DEV_SERVER_URL}#${arg}`);
  } else {
    void childWindow.loadFile(indexHtml, { hash: arg });
  }
});

ipcMain.handle('close-window', () => {
  app.quit();
});

ipcMain.handle('minimize-to-tray', () => {
  win?.hide();
});

ipcMain.handle('minimize-window', () => {
  win?.minimize();
});

// 全屏
ipcMain.handle('toggle-fullscreen', () => {
  win?.setFullScreen(!win?.isFullScreen());
});
