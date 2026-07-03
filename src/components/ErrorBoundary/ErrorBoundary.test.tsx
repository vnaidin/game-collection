import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import i18n from '@/i18n';
import { theme } from '@/settings/theme';
import ErrorBoundary from './ErrorBoundary';

const Bomb = () => {
  throw new Error('boom');
};

const renderWithProviders = (ui: ReactNode) =>
  render(
    <MantineProvider theme={theme}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={['/en/ten-matcher']}>{ui}</MemoryRouter>
      </I18nextProvider>
    </MantineProvider>,
  );

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('renders children when there is no error', () => {
  renderWithProviders(
    <ErrorBoundary variant="game">
      <div>All good</div>
    </ErrorBoundary>,
  );
  expect(screen.getByText('All good')).toBeInTheDocument();
});

test('renders a fallback instead of crashing when a child throws', () => {
  renderWithProviders(
    <ErrorBoundary variant="game">
      <Bomb />
    </ErrorBoundary>,
  );
  expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to Games' })).toBeInTheDocument();
});

test('shows the app-level recovery actions for the app variant', () => {
  renderWithProviders(
    <ErrorBoundary variant="app">
      <Bomb />
    </ErrorBoundary>,
  );
  expect(screen.getByRole('button', { name: 'Reload Page' })).toBeInTheDocument();
});
