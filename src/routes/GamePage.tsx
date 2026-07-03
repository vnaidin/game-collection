import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary';
import PageMeta from '@/components/PageMeta';
import { GAMES } from '@/settings/games';

const GamePage = () => {
  const { t } = useTranslation('common');
  const { gameId } = useParams<{ gameId: string }>();
  const game = GAMES.find((candidate) => candidate.id === gameId);

  if (!game) {
    return <Navigate to=".." replace />;
  }

  const GameComponent = game.component;
  return (
    <>
      <PageMeta
        title={`${t(`${game.id}:title`)} — ${t('appTitle')}`}
        description={t(`${game.id}:meta.description`)}
      />
      <ErrorBoundary variant="game" key={gameId}>
        <GameComponent />
      </ErrorBoundary>
    </>
  );
};

export default GamePage;
