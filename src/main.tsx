import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress non-fatal benign ResizeObserver loop warnings/errors
if (typeof window !== 'undefined') {
  const resizeObserverErrMsgs = [
    'ResizeObserver loop completed with undelivered notifications.',
    'ResizeObserver loop limit exceeded'
  ];

  const isResizeObserverError = (msg: unknown) => {
    if (typeof msg === 'string') {
      return resizeObserverErrMsgs.some((m) => msg.includes(m));
    }
    if (msg && typeof msg === 'object' && 'message' in msg && typeof (msg as any).message === 'string') {
      return resizeObserverErrMsgs.some((m) => (msg as any).message.includes(m));
    }
    return false;
  };

  window.addEventListener(
    'error',
    (event) => {
      if (isResizeObserverError(event.message) || isResizeObserverError(event.error)) {
        event.stopImmediatePropagation();
        event.preventDefault();
      }
    },
    true
  );

  window.addEventListener('unhandledrejection', (event) => {
    if (isResizeObserverError(event.reason)) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  });

  const originalOnError = window.onerror;
  window.onerror = (message, source, lineno, colno, error) => {
    if (isResizeObserverError(message) || isResizeObserverError(error)) {
      return true;
    }
    if (originalOnError) {
      return originalOnError(message, source, lineno, colno, error);
    }
    return false;
  };

  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    if (args.some(isResizeObserverError)) {
      return;
    }
    originalConsoleError(...args);
  };

  const originalConsoleWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    if (args.some(isResizeObserverError)) {
      return;
    }
    originalConsoleWarn(...args);
  };
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

