import game2048 from '@/games/2048';
import pacmanGame from '@/games/pacman';
import snakeGame from '@/games/snake';
import stackAttackGame from '@/games/stack-attack';
import tenMatcherGame from '@/games/ten-matcher';
import type { GameDefinition } from '@/types';

export const GAMES: GameDefinition[] = [
  tenMatcherGame,
  game2048,
  snakeGame,
  pacmanGame,
  stackAttackGame,
];
