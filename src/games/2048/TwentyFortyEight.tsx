import { Button, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  GAME_2048_GRID_SIZE,
  GAME_2048_HIGHEST_SCORE_STORAGE_KEY,
  GAME_2048_NEW_TILE_FOUR_PROBABILITY,
  GAME_2048_WINNING_TILE,
} from '@/settings/2048';
import type { Board2048, Direction2048 } from '@/types';
import './TwentyFortyEight.css';

const createEmptyBoard = (): Board2048 =>
  Array.from({ length: GAME_2048_GRID_SIZE }, () => Array(GAME_2048_GRID_SIZE).fill(0));

const cloneBoard = (board: Board2048): Board2048 => board.map((row) => [...row]);

const getEmptyCells = (board: Board2048): [number, number][] => {
  const cells: [number, number][] = [];
  board.forEach((row, rowIndex) =>
    row.forEach((value, columnIndex) => {
      if (value === 0) cells.push([rowIndex, columnIndex]);
    }),
  );
  return cells;
};

const addRandomTile = (board: Board2048): Board2048 => {
  const emptyCells = getEmptyCells(board);
  if (emptyCells.length === 0) return board;
  const [row, column] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const next = cloneBoard(board);
  next[row][column] = Math.random() < GAME_2048_NEW_TILE_FOUR_PROBABILITY ? 4 : 2;
  return next;
};

const createInitialBoard = (): Board2048 => addRandomTile(addRandomTile(createEmptyBoard()));

const slideRowLeft = (row: number[]): { row: number[]; scoreGained: number } => {
  const nonZero = row.filter((value) => value !== 0);
  const merged: number[] = [];
  let scoreGained = 0;
  let i = 0;
  while (i < nonZero.length) {
    if (nonZero[i] === nonZero[i + 1]) {
      const mergedValue = nonZero[i] * 2;
      merged.push(mergedValue);
      scoreGained += mergedValue;
      i += 2;
    } else {
      merged.push(nonZero[i]);
      i += 1;
    }
  }
  while (merged.length < row.length) merged.push(0);
  return { row: merged, scoreGained };
};

const transpose = (board: Board2048): Board2048 =>
  board[0].map((_, columnIndex) => board.map((row) => row[columnIndex]));

const reverseRows = (board: Board2048): Board2048 => board.map((row) => [...row].reverse());

const move = (
  board: Board2048,
  direction: Direction2048,
): { board: Board2048; scoreGained: number; moved: boolean } => {
  let working = cloneBoard(board);
  if (direction === 'up' || direction === 'down') working = transpose(working);
  if (direction === 'right' || direction === 'down') working = reverseRows(working);

  let scoreGained = 0;
  working = working.map((row) => {
    const result = slideRowLeft(row);
    scoreGained += result.scoreGained;
    return result.row;
  });

  if (direction === 'right' || direction === 'down') working = reverseRows(working);
  if (direction === 'up' || direction === 'down') working = transpose(working);

  const moved = JSON.stringify(working) !== JSON.stringify(board);
  return { board: working, scoreGained, moved };
};

const hasAvailableMoves = (board: Board2048): boolean => {
  if (getEmptyCells(board).length > 0) return true;
  for (let row = 0; row < board.length; row++) {
    for (let column = 0; column < board[row].length; column++) {
      const value = board[row][column];
      if (column + 1 < board[row].length && board[row][column + 1] === value) return true;
      if (row + 1 < board.length && board[row + 1][column] === value) return true;
    }
  }
  return false;
};

function TwentyFortyEight() {
  const { t } = useTranslation('2048');
  const [board, setBoard] = useState<Board2048>(createInitialBoard);
  const [score, setScore] = useState(0);
  const [highestScore, setHighestScore] = useState(() => {
    const stored = localStorage.getItem(GAME_2048_HIGHEST_SCORE_STORAGE_KEY);
    return stored ? parseInt(stored) : 0;
  });
  const [hasWon, setHasWon] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    if (score > highestScore) {
      setHighestScore(score);
      localStorage.setItem(GAME_2048_HIGHEST_SCORE_STORAGE_KEY, score.toString());
    }
  }, [score, highestScore]);

  useEffect(() => {
    if (!hasWon && board.some((row) => row.some((value) => value === GAME_2048_WINNING_TILE))) {
      setHasWon(true);
      alert(t('winMessage'));
    }
  }, [board, hasWon, t]);

  useEffect(() => {
    if (!isGameOver && !hasAvailableMoves(board)) {
      setIsGameOver(true);
      alert(t('gameOverMessage'));
    }
  }, [board, isGameOver, t]);

  const handleMove = useCallback(
    (direction: Direction2048) => {
      if (isGameOver) return;
      setBoard((current) => {
        const result = move(current, direction);
        if (!result.moved) return current;
        setScore((previousScore) => previousScore + result.scoreGained);
        return addRandomTile(result.board);
      });
    },
    [isGameOver],
  );

  useEffect(() => {
    const keyToDirection: Record<string, Direction2048> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = keyToDirection[event.key];
      if (direction) {
        event.preventDefault();
        handleMove(direction);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove]);

  const handleNewGame = () => {
    setBoard(createInitialBoard());
    setScore(0);
    setHasWon(false);
    setIsGameOver(false);
  };

  return (
    <Stack align="center" gap="sm" py="md" className="TwentyFortyEight">
      <Title order={1}>{t('title')}</Title>
      <Title order={2}>{t('score', { score })}</Title>
      <Title order={2}>{t('highestScore', { score: highestScore })}</Title>
      <Text ta="center" maw={400}>
        {t('instructions')}
      </Text>
      <div className="board">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="board-row">
            {row.map((value, columnIndex) => (
              <div key={columnIndex} className="tile" data-value={value || undefined}>
                {value !== 0 ? value : ''}
              </div>
            ))}
          </div>
        ))}
      </div>
      <SimpleGrid cols={3} spacing="xs" w={340}>
        <div />
        <Button size="sm" px="xs" onClick={() => handleMove('up')}>
          {t('moveUp')}
        </Button>
        <div />
        <Button size="sm" px="xs" onClick={() => handleMove('left')}>
          {t('moveLeft')}
        </Button>
        <Button size="sm" px="xs" onClick={() => handleMove('down')}>
          {t('moveDown')}
        </Button>
        <Button size="sm" px="xs" onClick={() => handleMove('right')}>
          {t('moveRight')}
        </Button>
      </SimpleGrid>
      <Button onClick={handleNewGame} variant="light">
        {t('newGame')}
      </Button>
    </Stack>
  );
}

export default TwentyFortyEight;
