import { Anchor, Group, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import LanguageSwitcher from '@/layout/LanguageSwitcher';
import ThemeSwitcher from '@/layout/ThemeSwitcher';

const Header = () => {
  const { t } = useTranslation('common');
  const { lng } = useParams<{ lng: string }>();

  return (
    <Group h="100%" px="md" justify="space-between" wrap="nowrap">
      <Anchor component={Link} to={`/${lng}`} underline="never" c="inherit">
        <Title order={3}>{t('appTitle')}</Title>
      </Anchor>
      <Group wrap="nowrap">
        <ThemeSwitcher />
        <LanguageSwitcher />
      </Group>
    </Group>
  );
};

export default Header;
