import { Box, Button, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PACMAN_CELL_SIZE,
  PACMAN_DOT_SCORE,
  PACMAN_GHOST_COUNT,
  PACMAN_GHOST_RANDOM_MOVE_CHANCE,
  PACMAN_GRID_HEIGHT,
  PACMAN_GRID_WIDTH,
  PACMAN_HIGHEST_SCORE_STORAGE_KEY,
  PACMAN_TICK_MS,
} from '@/settings/pacman';
import type { PacmanCellType, PacmanDirection, PacmanPosition } from '@/types';
import { createDots, createMaze, getNextPosition, isPathCell } from './maze';

const DIRECTIONS: PacmanDirection[] = ['up', 'down', 'left', 'right'];

const manhattanDistance = (a: PacmanPosition, b: PacmanPosition): number =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

const createGhostStarts = (): PacmanPosition[] => {
  const bottomRight: PacmanPosition = { x: PACMAN_GRID_WIDTH - 2, y: PACMAN_GRID_HEIGHT - 2 };
  const topRight: PacmanPosition = { x: PACMAN_GRID_WIDTH - 2, y: 1 };
  return [bottomRight, topRight].slice(0, PACMAN_GHOST_COUNT);
};

const moveGhostTowards = (
  ghost: PacmanPosition,
  target: PacmanPosition,
  maze: PacmanCellType[][],
): PacmanPosition => {
  const candidates = DIRECTIONS.map((direction) => ({
    direction,
    position: getNextPosition(ghost, direction),
  })).filter(({ position }) => isPathCell(maze, position));

  if (candidates.length === 0) return ghost;

  if (Math.random() < PACMAN_GHOST_RANDOM_MOVE_CHANCE) {
    return candidates[Math.floor(Math.random() * candidates.length)].position;
  }

  candidates.sort(
    (a, b) => manhattanDistance(a.position, target) - manhattanDistance(b.position, target),
  );
  return candidates[0].position;
};

function Pacman() {
  const { t } = useTranslation('pacman');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mazeRef = useRef<PacmanCellType[][]>(createMaze());
  const playerStart: PacmanPosition = { x: 1, y: 1 };
  const playerRef = useRef<PacmanPosition>(playerStart);
  const ghostsRef = useRef<PacmanPosition[]>(createGhostStarts());
  const dotsRef = useRef<Set<string>>(createDots(mazeRef.current, [playerStart]));
  const directionRef = useRef<PacmanDirection>('right');
  const queuedDirectionRef = useRef<PacmanDirection>('right');

  const [, setRenderTick] = useState(0);
  const [score, setScore] = useState(0);
  const [highestScore, setHighestScore] = useState(() => {
    const stored = localStorage.getItem(PACMAN_HIGHEST_SCORE_STORAGE_KEY);
    return stored ? parseInt(stored) : 0;
  });
  const [isGameOver, setIsGameOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);

  useEffect(() => {
    if (score > highestScore) {
      setHighestScore(score);
      localStorage.setItem(PACMAN_HIGHEST_SCORE_STORAGE_KEY, score.toString());
    }
  }, [score, highestScore]);

  useEffect(() => {
    if (hasWon) alert(t('winMessage'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasWon]);

  useEffect(() => {
    if (isGameOver) alert(t('gameOverMessage'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGameOver]);

  const handleDirectionInput = (direction: PacmanDirection) => {
    queuedDirectionRef.current = direction;
  };

  useEffect(() => {
    const keyToDirection: Record<string, PacmanDirection> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = keyToDirection[event.key];
      if (!direction) return;
      event.preventDefault();
      handleDirectionInput(direction);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isGameOver || hasWon) return;
    const id = setInterval(() => {
      const maze = mazeRef.current;
      const player = playerRef.current;

      const desiredMove = getNextPosition(player, queuedDirectionRef.current);
      const canMoveDesired = isPathCell(maze, desiredMove);
      const activeDirection = canMoveDesired ? queuedDirectionRef.current : directionRef.current;
      const fallbackMove = getNextPosition(player, activeDirection);
      const nextPlayer = isPathCell(maze, fallbackMove) ? fallbackMove : player;

      directionRef.current = activeDirection;
      playerRef.current = nextPlayer;

      const dotKey = `${nextPlayer.x}:${nextPlayer.y}`;
      if (dotsRef.current.has(dotKey)) {
        dotsRef.current.delete(dotKey);
        setScore((previousScore) => previousScore + PACMAN_DOT_SCORE);
      }

      ghostsRef.current = ghostsRef.current.map((ghost) =>
        moveGhostTowards(ghost, nextPlayer, maze),
      );

      const caught = ghostsRef.current.some(
        (ghost) => ghost.x === nextPlayer.x && ghost.y === nextPlayer.y,
      );
      if (caught) {
        setIsGameOver(true);
      } else if (dotsRef.current.size === 0) {
        setHasWon(true);
      }

      setRenderTick((tick) => tick + 1);
    }, PACMAN_TICK_MS);
    return () => clearInterval(id);
  }, [isGameOver, hasWon]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    mazeRef.current.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell !== 'wall') return;
        ctx.fillStyle = '#1971c2';
        ctx.fillRect(
          x * PACMAN_CELL_SIZE,
          y * PACMAN_CELL_SIZE,
          PACMAN_CELL_SIZE,
          PACMAN_CELL_SIZE,
        );
      });
    });

    ctx.fillStyle = '#f8f9fa';
    dotsRef.current.forEach((key) => {
      const [x, y] = key.split(':').map(Number);
      ctx.beginPath();
      ctx.arc(
        x * PACMAN_CELL_SIZE + PACMAN_CELL_SIZE / 2,
        y * PACMAN_CELL_SIZE + PACMAN_CELL_SIZE / 2,
        2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });

    ctx.fillStyle = '#fcc419';
    ctx.beginPath();
    ctx.arc(
      playerRef.current.x * PACMAN_CELL_SIZE + PACMAN_CELL_SIZE / 2,
      playerRef.current.y * PACMAN_CELL_SIZE + PACMAN_CELL_SIZE / 2,
      PACMAN_CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    const ghostColors = ['#fa5252', '#e64980', '#7950f2', '#15aabf'];
    ghostsRef.current.forEach((ghost, index) => {
      ctx.fillStyle = ghostColors[index % ghostColors.length];
      ctx.beginPath();
      ctx.arc(
        ghost.x * PACMAN_CELL_SIZE + PACMAN_CELL_SIZE / 2,
        ghost.y * PACMAN_CELL_SIZE + PACMAN_CELL_SIZE / 2,
        PACMAN_CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });
  });

  const handleNewGame = () => {
    playerRef.current = playerStart;
    ghostsRef.current = createGhostStarts();
    dotsRef.current = createDots(mazeRef.current, [playerStart]);
    directionRef.current = 'right';
    queuedDirectionRef.current = 'right';
    setScore(0);
    setIsGameOver(false);
    setHasWon(false);
    setRenderTick((tick) => tick + 1);
  };

  return (
    <Stack align="center" gap="sm" py="md" className="Pacman">
      <Title order={1}>{t('title')}</Title>
      <Title order={2}>{t('score', { score })}</Title>
      <Title order={2}>{t('highestScore', { score: highestScore })}</Title>
      <Text ta="center" maw={400}>
        {t('instructions')}
      </Text>
      <Box style={{ border: '1px solid var(--mantine-color-default-border)' }}>
        <canvas
          ref={canvasRef}
          width={PACMAN_GRID_WIDTH * PACMAN_CELL_SIZE}
          height={PACMAN_GRID_HEIGHT * PACMAN_CELL_SIZE}
        />
      </Box>
      <SimpleGrid cols={3} spacing="xs" w={340}>
        <div />
        <Button size="sm" px="xs" onClick={() => handleDirectionInput('up')}>
          {t('moveUp')}
        </Button>
        <div />
        <Button size="sm" px="xs" onClick={() => handleDirectionInput('left')}>
          {t('moveLeft')}
        </Button>
        <Button size="sm" px="xs" onClick={() => handleDirectionInput('down')}>
          {t('moveDown')}
        </Button>
        <Button size="sm" px="xs" onClick={() => handleDirectionInput('right')}>
          {t('moveRight')}
        </Button>
      </SimpleGrid>
      <Button onClick={handleNewGame} variant="light">
        {t('newGame')}
      </Button>
    </Stack>
  );
}

export default Pacman;
