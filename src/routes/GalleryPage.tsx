import { Button, Card, SimpleGrid, Stack, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import PageMeta from '@/components/PageMeta';
import { GAMES } from '@/settings/games';

const GalleryPage = () => {
  const { t } = useTranslation('common');
  const { lng } = useParams<{ lng: string }>();

  return (
    <Stack align="center" gap="lg" py="xl">
      <PageMeta
        title={`${t('gallery.title')} — ${t('appTitle')}`}
        description={t('meta.description')}
      />
      <Title order={1}>{t('gallery.title')}</Title>
      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
        {GAMES.map((game) => (
          <Card key={game.id} withBorder padding="lg" radius="md" w={220}>
            <Stack align="center" gap="sm">
              <Title order={3}>{t(`${game.id}:title`)}</Title>
              <Button component={Link} to={`/${lng}/${game.id}`} fullWidth>
                {t('gallery.play')}
              </Button>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
};

export default GalleryPage;
