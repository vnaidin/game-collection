export interface StackAttackCrate {
  id: number;
  row: number;
  col: number;
}

export interface StackAttackPlayerPosition {
  row: number;
  col: number;
}

export interface StackAttackVisualPosition {
  row: number;
  col: number;
}

/** A scheduled tween from one grid position to another over a known real-time duration. */
export interface StackAttackTween {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  startedAt: number;
  durationMs: number;
}

export type StackAttackFacing = 'left' | 'right';

export type StackAttackPhase = 'select' | 'playing' | 'gameOver';

export type StackAttackGameOverReason = 'lives' | 'gridFull';

export type StackAttackWorkerId = 'runner' | 'reacher' | 'carrier';

export interface StackAttackWorkerConfig {
  id: StackAttackWorkerId;
  allowKeyRepeat: boolean;
  canClimbStack: boolean;
  canPushStack: boolean;
}

export interface StackAttackMoveAbilities {
  canClimbStack: boolean;
  canPushStack: boolean;
}

export interface StackAttackSlidingCrate {
  id: number;
  col: number;
  startedAt: number;
  durationMs: number;
}
