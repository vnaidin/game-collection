import { Box, Button, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  SNAKE_CELL_SIZE,
  SNAKE_GRID_SIZE,
  SNAKE_HIGHEST_SCORE_STORAGE_KEY,
  SNAKE_INITIAL_LENGTH,
  SNAKE_TICK_MS,
} from '@/settings/snake';
import type { SnakeDirection, SnakePosition } from '@/types';

const OPPOSITE_DIRECTION: Record<SnakeDirection, SnakeDirection> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

const getNextPosition = (position: SnakePosition, direction: SnakeDirection): SnakePosition => {
  switch (direction) {
    case 'up':
      return { x: position.x, y: position.y - 1 };
    case 'down':
      return { x: position.x, y: position.y + 1 };
    case 'left':
      return { x: position.x - 1, y: position.y };
    case 'right':
      return { x: position.x + 1, y: position.y };
  }
};

const createInitialSnake = (): SnakePosition[] =>
  Array.from({ length: SNAKE_INITIAL_LENGTH }, (_, index) => ({
    x: Math.floor(SNAKE_GRID_SIZE / 2) - index,
    y: Math.floor(SNAKE_GRID_SIZE / 2),
  }));

const createRandomFood = (occupied: SnakePosition[]): SnakePosition => {
  const freeCells: SnakePosition[] = [];
  for (let x = 0; x < SNAKE_GRID_SIZE; x++) {
    for (let y = 0; y < SNAKE_GRID_SIZE; y++) {
      if (!occupied.some((segment) => segment.x === x && segment.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }
  return freeCells[Math.floor(Math.random() * freeCells.length)];
};

function Snake() {
  const { t } = useTranslation('snake');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const directionRef = useRef<SnakeDirection>('right');
  const queuedDirectionRef = useRef<SnakeDirection>('right');

  const [snake, setSnake] = useState<SnakePosition[]>(createInitialSnake);
  const [food, setFood] = useState<SnakePosition>(() => createRandomFood(createInitialSnake()));
  const foodRef = useRef(food);
  const [score, setScore] = useState(0);
  const [highestScore, setHighestScore] = useState(() => {
    const stored = localStorage.getItem(SNAKE_HIGHEST_SCORE_STORAGE_KEY);
    return stored ? parseInt(stored) : 0;
  });
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    foodRef.current = food;
  }, [food]);

  useEffect(() => {
    if (score > highestScore) {
      setHighestScore(score);
      localStorage.setItem(SNAKE_HIGHEST_SCORE_STORAGE_KEY, score.toString());
    }
  }, [score, highestScore]);

  useEffect(() => {
    if (isGameOver) {
      alert(t('gameOverMessage', { score }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGameOver]);

  const handleDirectionInput = (direction: SnakeDirection) => {
    if (OPPOSITE_DIRECTION[direction] === directionRef.current) return;
    queuedDirectionRef.current = direction;
  };

  useEffect(() => {
    const keyToDirection: Record<string, SnakeDirection> = {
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
    if (isGameOver) return;
    const id = setInterval(() => {
      directionRef.current = queuedDirectionRef.current;
      setSnake((previousSnake) => {
        const head = previousSnake[0];
        const nextHead = getNextPosition(head, directionRef.current);

        const hitWall =
          nextHead.x < 0 ||
          nextHead.y < 0 ||
          nextHead.x >= SNAKE_GRID_SIZE ||
          nextHead.y >= SNAKE_GRID_SIZE;
        const hitSelf = previousSnake.some(
          (segment) => segment.x === nextHead.x && segment.y === nextHead.y,
        );
        if (hitWall || hitSelf) {
          setIsGameOver(true);
          return previousSnake;
        }

        const ateFood = nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
        const nextSnake = [nextHead, ...previousSnake];
        if (ateFood) {
          setScore((previousScore) => previousScore + 1);
          setFood(createRandomFood(nextSnake));
        } else {
          nextSnake.pop();
        }
        return nextSnake;
      });
    }, SNAKE_TICK_MS);
    return () => clearInterval(id);
  }, [isGameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.fillStyle = '#212529';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e03131';
    ctx.fillRect(
      food.x * SNAKE_CELL_SIZE,
      food.y * SNAKE_CELL_SIZE,
      SNAKE_CELL_SIZE - 1,
      SNAKE_CELL_SIZE - 1,
    );

    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#2f9e44' : '#51cf66';
      ctx.fillRect(
        segment.x * SNAKE_CELL_SIZE,
        segment.y * SNAKE_CELL_SIZE,
        SNAKE_CELL_SIZE - 1,
        SNAKE_CELL_SIZE - 1,
      );
    });
  }, [snake, food]);

  const handleNewGame = () => {
    const initialSnake = createInitialSnake();
    directionRef.current = 'right';
    queuedDirectionRef.current = 'right';
    setSnake(initialSnake);
    setFood(createRandomFood(initialSnake));
    setScore(0);
    setIsGameOver(false);
  };

  return (
    <Stack align="center" gap="sm" py="md" className="Snake">
      <Title order={1}>{t('title')}</Title>
      <Title order={2}>{t('score', { score })}</Title>
      <Title order={2}>{t('highestScore', { score: highestScore })}</Title>
      <Text ta="center" maw={400}>
        {t('instructions')}
      </Text>
      <Box style={{ border: '1px solid var(--mantine-color-default-border)' }}>
        <canvas
          ref={canvasRef}
          width={SNAKE_GRID_SIZE * SNAKE_CELL_SIZE}
          height={SNAKE_GRID_SIZE * SNAKE_CELL_SIZE}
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

export default Snake;
