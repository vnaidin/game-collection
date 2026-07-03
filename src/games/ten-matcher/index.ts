import type { GameDefinition } from '@/types';
import en from './locales/en.json';
import uk from './locales/uk.json';
import TenMatcher from './TenMatcher';

const tenMatcherGame: GameDefinition = {
  id: 'ten-matcher',
  component: TenMatcher,
  translations: { en, uk },
};

export default tenMatcherGame;
