import { Group, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation('common');

  return (
    <Group h="100%" px="md" justify="center">
      <Text size="sm" c="dimmed">
        {t('footer.text', { year: new Date().getFullYear() })}
      </Text>
    </Group>
  );
};

export default Footer;
