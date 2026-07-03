import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { DEFAULT_LANGUAGE } from '@/settings/languages';

export interface ErrorFallbackProps {
  variant: 'app' | 'game';
  onRetry: () => void;
}

const ErrorFallback = ({ variant, onRetry }: ErrorFallbackProps) => {
  const { t } = useTranslation('common');
  const { lng } = useParams<{ lng: string }>();
  const galleryPath = `/${lng ?? DEFAULT_LANGUAGE}`;

  return (
    <Stack align="center" gap="sm" py="xl">
      <Title order={2}>{t('error.title')}</Title>
      <Text ta="center" maw={420}>
        {variant === 'game' ? t('error.gameDescription') : t('error.appDescription')}
      </Text>
      <Group>
        {variant === 'game' ? (
          <>
            <Button onClick={onRetry} variant="light">
              {t('error.retry')}
            </Button>
            <Button component={Link} to={galleryPath}>
              {t('error.backToGallery')}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onRetry} variant="light">
              {t('error.retry')}
            </Button>
            <Button onClick={() => window.location.reload()}>{t('error.reload')}</Button>
          </>
        )}
      </Group>
    </Stack>
  );
};

export default ErrorFallback;
