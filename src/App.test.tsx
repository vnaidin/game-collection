import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { test, expect } from 'vitest';
import App from '@/App';
import i18n from '@/i18n';
import { theme } from '@/settings/theme';

const renderAt = (path: string) =>
  render(
    <MantineProvider theme={theme}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </I18nextProvider>
    </MantineProvider>,
  );

test('renders the game gallery with all game cards', () => {
  renderAt('/en');
  expect(screen.getByRole('heading', { name: 'Choose a game' })).toBeInTheDocument();
  expect(screen.getByText('Ten Matcher')).toBeInTheDocument();
  expect(screen.getByText('2048')).toBeInTheDocument();
  expect(screen.getByText('Snake')).toBeInTheDocument();
  expect(screen.getByText('Pac-Man')).toBeInTheDocument();
  expect(screen.getByText('Stack Attack')).toBeInTheDocument();
});

test('renders the Ten Matcher game at its route', () => {
  renderAt('/en/ten-matcher');
  expect(screen.getByRole('heading', { name: 'Ten Matcher' })).toBeInTheDocument();
});

test('renders the 2048 game at its route', () => {
  renderAt('/en/2048');
  expect(screen.getByRole('heading', { name: '2048' })).toBeInTheDocument();
});

test('renders the Snake game at its route', () => {
  renderAt('/en/snake');
  expect(screen.getByRole('heading', { name: 'Snake' })).toBeInTheDocument();
});

test('renders the Pac-Man game at its route', () => {
  renderAt('/en/pacman');
  expect(screen.getByRole('heading', { name: 'Pac-Man' })).toBeInTheDocument();
});

test('renders the Stack Attack game at its route', () => {
  renderAt('/en/stack-attack');
  expect(screen.getByRole('heading', { name: 'Stack Attack' })).toBeInTheDocument();
});

test('redirects an unsupported language to the default language', () => {
  renderAt('/fr');
  expect(screen.getByRole('heading', { name: 'Choose a game' })).toBeInTheDocument();
});
