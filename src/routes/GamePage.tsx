import { Navigate, useParams } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary';
import { GAMES } from '@/settings/games';

const GamePage = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const game = GAMES.find((candidate) => candidate.id === gameId);

  if (!game) {
    return <Navigate to=".." replace />;
  }

  const GameComponent = game.component;
  return (
    <ErrorBoundary variant="game" key={gameId}>
      <GameComponent />
    </ErrorBoundary>
  );
};

export default GamePage;
