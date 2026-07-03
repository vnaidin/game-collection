import type { GameDefinition } from '@/types';
import en from './locales/en.json';
import uk from './locales/uk.json';
import StackAttack from './StackAttack';

const stackAttackGame: GameDefinition = {
  id: 'stack-attack',
  component: StackAttack,
  translations: { en, uk },
};

export default stackAttackGame;
