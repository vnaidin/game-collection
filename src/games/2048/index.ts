import type { GameDefinition } from '@/types';
import en from './locales/en.json';
import uk from './locales/uk.json';
import TwentyFortyEight from './TwentyFortyEight';

const game2048: GameDefinition = {
  id: '2048',
  component: TwentyFortyEight,
  translations: { en, uk },
};

export default game2048;
