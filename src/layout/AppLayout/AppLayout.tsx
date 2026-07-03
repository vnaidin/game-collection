import { AppShell } from '@mantine/core';
import { Outlet } from 'react-router-dom';
import Footer from '@/layout/Footer';
import Header from '@/layout/Header';

const AppLayout = () => (
  <AppShell header={{ height: 60 }} footer={{ height: 50 }} padding="md">
    <AppShell.Header>
      <Header />
    </AppShell.Header>
    <AppShell.Main>
      <Outlet />
    </AppShell.Main>
    <AppShell.Footer>
      <Footer />
    </AppShell.Footer>
  </AppShell>
);

export default AppLayout;
