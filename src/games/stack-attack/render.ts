import {
  STACK_ATTACK_CANVAS_WIDTH,
  STACK_ATTACK_CELL_SIZE,
  STACK_ATTACK_RAMP_HEIGHT,
} from '@/settings/stack-attack';
import type { StackAttackFacing } from '@/types';

export const drawCrate = (ctx: CanvasRenderingContext2D, x: number, y: number): void => {
  const size = STACK_ATTACK_CELL_SIZE;
  const pad = 2;
  ctx.fillStyle = '#c98a4b';
  ctx.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + pad, y + pad, size - pad * 2, size - pad * 2);
  ctx.beginPath();
  ctx.moveTo(x + pad, y + pad);
  ctx.lineTo(x + size - pad, y + size - pad);
  ctx.moveTo(x + size - pad, y + pad);
  ctx.lineTo(x + pad, y + size - pad);
  ctx.stroke();
};

/** Draws a simple humanoid dockworker: hard hat, head, torso, arms and legs. */
export const drawWorker = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: StackAttackFacing,
  hatColor: string,
): void => {
  const size = STACK_ATTACK_CELL_SIZE;
  const cx = x + size / 2;
  const faceOffset = facing === 'left' ? -1 : 1;

  const headRadius = size * 0.18;
  const headCy = y + size * 0.28;
  const shoulderY = y + size * 0.46;
  const hipY = y + size * 0.72;
  const footY = y + size * 0.96;

  ctx.strokeStyle = '#2b2d42';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  // legs
  ctx.beginPath();
  ctx.moveTo(cx, hipY);
  ctx.lineTo(cx - size * 0.16, footY);
  ctx.moveTo(cx, hipY);
  ctx.lineTo(cx + size * 0.16, footY);
  ctx.stroke();

  // torso
  ctx.strokeStyle = '#e07a5f';
  ctx.lineWidth = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(cx, shoulderY);
  ctx.lineTo(cx, hipY);
  ctx.stroke();

  // arms
  ctx.strokeStyle = '#2b2d42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, shoulderY + size * 0.04);
  ctx.lineTo(cx - size * 0.2, shoulderY + size * 0.2);
  ctx.moveTo(cx, shoulderY + size * 0.04);
  ctx.lineTo(cx + size * 0.2, shoulderY + size * 0.2);
  ctx.stroke();

  // head
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(cx, headCy, headRadius, 0, Math.PI * 2);
  ctx.fill();

  // hard hat
  ctx.fillStyle = hatColor;
  ctx.beginPath();
  ctx.arc(cx, headCy - headRadius * 0.15, headRadius * 1.05, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(
    cx - headRadius * 1.15,
    headCy - headRadius * 0.25,
    headRadius * 2.3,
    headRadius * 0.35,
  );

  // eye, indicating facing direction
  ctx.fillStyle = '#2b2d42';
  ctx.beginPath();
  ctx.arc(
    cx + faceOffset * headRadius * 0.4,
    headCy + headRadius * 0.1,
    headRadius * 0.15,
    0,
    Math.PI * 2,
  );
  ctx.fill();
};

/** Draws the crane ramp/chute in the top-right corner that boxes slide down. */
export const drawRamp = (ctx: CanvasRenderingContext2D): void => {
  const rampTopX = STACK_ATTACK_CANVAS_WIDTH;
  const rampTopY = 4;
  const rampBottomX = STACK_ATTACK_CANVAS_WIDTH - STACK_ATTACK_CELL_SIZE * 3;
  const rampBottomY = STACK_ATTACK_RAMP_HEIGHT - 6;

  ctx.fillStyle = '#6c757d';
  ctx.beginPath();
  ctx.moveTo(rampTopX, rampTopY);
  ctx.lineTo(rampBottomX, rampBottomY);
  ctx.lineTo(rampBottomX + 10, rampBottomY + 8);
  ctx.lineTo(rampTopX, rampTopY + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#495057';
  ctx.fillRect(rampTopX - 14, 0, 14, STACK_ATTACK_RAMP_HEIGHT * 0.5);
};

/** Position of a crate mid-slide down the ramp, interpolated from the ramp origin to its target column. */
export const getSlidingCratePosition = (
  targetCol: number,
  progress: number,
): { x: number; y: number } => {
  const startX = STACK_ATTACK_CANVAS_WIDTH - STACK_ATTACK_CELL_SIZE / 2;
  const startY = 8;
  const endX = targetCol * STACK_ATTACK_CELL_SIZE + STACK_ATTACK_CELL_SIZE / 2;
  const endY = STACK_ATTACK_RAMP_HEIGHT - STACK_ATTACK_CELL_SIZE / 2;
  const clamped = Math.min(1, Math.max(0, progress));
  return {
    x: startX + (endX - startX) * clamped,
    y: startY + (endY - startY) * clamped,
  };
};
