export interface PacmanPosition {
  x: number;
  y: number;
}

export type PacmanDirection = 'up' | 'down' | 'left' | 'right';

export type PacmanCellType = 'wall' | 'path';
