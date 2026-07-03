import type { GameDefinition } from '@/types';
import en from './locales/en.json';
import uk from './locales/uk.json';
import Snake from './Snake';

const snakeGame: GameDefinition = {
  id: 'snake',
  component: Snake,
  translations: { en, uk },
};

export default snakeGame;
