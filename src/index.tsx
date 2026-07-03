import { MantineProvider } from '@mantine/core';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import ErrorBoundary from '@/components/ErrorBoundary';
import i18n from '@/i18n';
import { theme } from '@/settings/theme';
import '@mantine/core/styles.css';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <I18nextProvider i18n={i18n}>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ErrorBoundary variant="app">
            <App />
          </ErrorBoundary>
        </BrowserRouter>
      </I18nextProvider>
    </MantineProvider>
  </React.StrictMode>,
);
