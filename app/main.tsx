import React from 'react';
import { RouterProvider } from '@tanstack/react-router';
import ReactDOM from 'react-dom/client';

import 'react-toastify/ReactToastify.css';
import './demos/ipc';
import './userWoker';
import './globals.css';

import type { NavigateOptions, ToOptions } from '@tanstack/react-router';

import { createRouter } from './router';

declare module '@react-types/shared' {
  interface RouterConfig {
    href: ToOptions['to'];
    routerOptions: Omit<NavigateOptions, keyof ToOptions>;
  }
}

// If you want use Node.js, the`nodeIntegration` needs to be enabled in the Main process.
// import './demos/node'

postMessage({ payload: 'removeLoading' }, '*');

// Set up a Router instance
const router = createRouter();

const rootElement = document.getElementById('root');

if (!rootElement) throw new Error('Root element not found');

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
