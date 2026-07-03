import type { StackAttackWorkerConfig } from '@/types';

export const STACK_ATTACK_COLS = 10;
export const STACK_ATTACK_ROWS = 12;
export const STACK_ATTACK_CELL_SIZE = 40;
export const STACK_ATTACK_RAMP_HEIGHT = 56;
export const STACK_ATTACK_CANVAS_WIDTH = STACK_ATTACK_COLS * STACK_ATTACK_CELL_SIZE;
export const STACK_ATTACK_CANVAS_HEIGHT =
  STACK_ATTACK_RAMP_HEIGHT + STACK_ATTACK_ROWS * STACK_ATTACK_CELL_SIZE;

export const STACK_ATTACK_INITIAL_LIVES = 3;

export const STACK_ATTACK_INITIAL_GRAVITY_TICK_MS = 420;
export const STACK_ATTACK_MIN_GRAVITY_TICK_MS = 120;
export const STACK_ATTACK_GRAVITY_SPEEDUP_PER_LEVEL = 20;

export const STACK_ATTACK_INITIAL_SPAWN_EVERY_TICKS = 7;
export const STACK_ATTACK_MIN_SPAWN_EVERY_TICKS = 2;

export const STACK_ATTACK_POINTS_PER_LEVEL = 300;
export const STACK_ATTACK_TICKS_PER_TIME_LEVEL = 60;
export const STACK_ATTACK_BASE_ROW_SCORE = 100;

export const STACK_ATTACK_SLIDE_DURATION_MS = 320;
export const STACK_ATTACK_INPUT_MOVE_DURATION_MS = 130;

export const STACK_ATTACK_HIGHEST_SCORE_STORAGE_KEY = 'stack-attack:highestScore';

export const STACK_ATTACK_WORKERS: StackAttackWorkerConfig[] = [
  { id: 'runner', allowKeyRepeat: true, canClimbStack: false, canPushStack: false },
  { id: 'reacher', allowKeyRepeat: false, canClimbStack: true, canPushStack: false },
  { id: 'carrier', allowKeyRepeat: false, canClimbStack: false, canPushStack: true },
];
