import { PACMAN_GRID_HEIGHT, PACMAN_GRID_WIDTH } from '@/settings/pacman';
import type { PacmanCellType, PacmanDirection, PacmanPosition } from '@/types';

export const createMaze = (): PacmanCellType[][] => {
  const maze: PacmanCellType[][] = Array.from({ length: PACMAN_GRID_HEIGHT }, () =>
    Array<PacmanCellType>(PACMAN_GRID_WIDTH).fill('path'),
  );

  for (let row = 0; row < PACMAN_GRID_HEIGHT; row++) {
    for (let column = 0; column < PACMAN_GRID_WIDTH; column++) {
      const isBorder =
        row === 0 ||
        column === 0 ||
        row === PACMAN_GRID_HEIGHT - 1 ||
        column === PACMAN_GRID_WIDTH - 1;
      const isPillar = row % 2 === 0 && column % 2 === 0;
      if (isBorder || isPillar) {
        maze[row][column] = 'wall';
      }
    }
  }

  return maze;
};

export const isPathCell = (maze: PacmanCellType[][], position: PacmanPosition): boolean => {
  const row = maze[position.y];
  return row?.[position.x] === 'path';
};

export const getNextPosition = (
  position: PacmanPosition,
  direction: PacmanDirection,
): PacmanPosition => {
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

export const createDots = (maze: PacmanCellType[][], excluded: PacmanPosition[]): Set<string> => {
  const dots = new Set<string>();
  maze.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (cell !== 'path') return;
      if (excluded.some((position) => position.x === x && position.y === y)) return;
      dots.add(`${x}:${y}`);
    });
  });
  return dots;
};
