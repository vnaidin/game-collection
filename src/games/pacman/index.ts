import type { GameDefinition } from '@/types';
import en from './locales/en.json';
import uk from './locales/uk.json';
import Pacman from './Pacman';

const pacmanGame: GameDefinition = {
  id: 'pacman',
  component: Pacman,
  translations: { en, uk },
};

export default pacmanGame;
