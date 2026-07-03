import { STACK_ATTACK_COLS, STACK_ATTACK_ROWS } from '@/settings/stack-attack';
import type {
  StackAttackCrate,
  StackAttackMoveAbilities,
  StackAttackPlayerPosition,
} from '@/types';

export const isInBounds = (row: number, col: number): boolean =>
  row >= 0 && row < STACK_ATTACK_ROWS && col >= 0 && col < STACK_ATTACK_COLS;

export type Occupancy = boolean[][];

export const buildOccupancy = (crates: StackAttackCrate[]): Occupancy => {
  const occupancy: Occupancy = Array.from({ length: STACK_ATTACK_ROWS }, () =>
    Array<boolean>(STACK_ATTACK_COLS).fill(false),
  );
  crates.forEach((crate) => {
    occupancy[crate.row][crate.col] = true;
  });
  return occupancy;
};

export const occupiedAt = (occupancy: Occupancy, row: number, col: number): boolean =>
  isInBounds(row, col) ? occupancy[row][col] : true;

/** Moves every crate down by exactly one cell where the cell below is empty. */
export const stepCrateGravity = (crates: StackAttackCrate[]): StackAttackCrate[] => {
  const occupancy = buildOccupancy(crates);
  const byId = new Map<number, StackAttackCrate>();
  const sortedByRowDescending = [...crates].sort((a, b) => b.row - a.row);

  for (const crate of sortedByRowDescending) {
    const canFall = crate.row < STACK_ATTACK_ROWS - 1 && !occupancy[crate.row + 1][crate.col];
    if (canFall) {
      occupancy[crate.row][crate.col] = false;
      occupancy[crate.row + 1][crate.col] = true;
      byId.set(crate.id, { ...crate, row: crate.row + 1 });
    } else {
      byId.set(crate.id, crate);
    }
  }

  return crates.map((crate) => byId.get(crate.id) as StackAttackCrate);
};

/** True if a crate landed on the given position this gravity step. */
export const didCrateLandOn = (
  previousCrates: StackAttackCrate[],
  nextCrates: StackAttackCrate[],
  position: StackAttackPlayerPosition,
): boolean => {
  const wasOccupied = previousCrates.some(
    (crate) => crate.row === position.row && crate.col === position.col,
  );
  if (wasOccupied) return false;
  return nextCrates.some((crate) => crate.row === position.row && crate.col === position.col);
};

export const isSupported = (occupancy: Occupancy, position: StackAttackPlayerPosition): boolean =>
  position.row === STACK_ATTACK_ROWS - 1 || occupiedAt(occupancy, position.row + 1, position.col);

export const stepPlayerGravity = (
  occupancy: Occupancy,
  position: StackAttackPlayerPosition,
): StackAttackPlayerPosition =>
  isSupported(occupancy, position) ? position : { row: position.row + 1, col: position.col };

export const isTrapped = (occupancy: Occupancy, position: StackAttackPlayerPosition): boolean => {
  const leftBlocked = occupiedAt(occupancy, position.row, position.col - 1);
  const rightBlocked = occupiedAt(occupancy, position.row, position.col + 1);
  const aboveBlocked = position.row > 0 && occupiedAt(occupancy, position.row - 1, position.col);
  return leftBlocked && rightBlocked && aboveBlocked;
};

export interface ClearRowsResult {
  crates: StackAttackCrate[];
  clearedCount: number;
  playerRow: number;
}

export const clearFullRows = (
  crates: StackAttackCrate[],
  playerPosition: StackAttackPlayerPosition,
): ClearRowsResult => {
  const occupancy = buildOccupancy(crates);
  const clearedIndices: number[] = [];
  for (let row = 0; row < STACK_ATTACK_ROWS; row++) {
    if (occupancy[row].every(Boolean)) clearedIndices.push(row);
  }

  if (clearedIndices.length === 0) {
    return { crates, clearedCount: 0, playerRow: playerPosition.row };
  }

  const clearedSet = new Set(clearedIndices);
  const shiftFor = (row: number) => clearedIndices.filter((index) => index > row).length;

  const survivors = crates
    .filter((crate) => !clearedSet.has(crate.row))
    .map((crate) => ({ ...crate, row: crate.row + shiftFor(crate.row) }));

  return {
    crates: survivors,
    clearedCount: clearedIndices.length,
    playerRow: playerPosition.row + shiftFor(playerPosition.row),
  };
};

export const respawnPlayer = (
  crates: StackAttackCrate[],
): { crates: StackAttackCrate[]; position: StackAttackPlayerPosition } => {
  const centerCol = Math.floor(STACK_ATTACK_COLS / 2);
  const bottomRow = STACK_ATTACK_ROWS - 1;
  const clearedCols = new Set([centerCol - 1, centerCol, centerCol + 1]);
  const clearedRows = new Set([bottomRow, bottomRow - 1]);

  const remaining = crates.filter(
    (crate) => !(clearedRows.has(crate.row) && clearedCols.has(crate.col)),
  );
  return { crates: remaining, position: { row: bottomRow, col: centerCol } };
};

export const isTopRowFull = (crates: StackAttackCrate[]): boolean => {
  const occupiedCols = new Set(crates.filter((crate) => crate.row === 0).map((crate) => crate.col));
  return occupiedCols.size === STACK_ATTACK_COLS;
};

export type MoveOutcome =
  | { type: 'blocked' }
  | { type: 'walk'; position: StackAttackPlayerPosition }
  | { type: 'climb'; position: StackAttackPlayerPosition }
  | { type: 'push'; position: StackAttackPlayerPosition; crates: StackAttackCrate[] };

/** Stack height (0, 1 or 2+) of crates immediately at (row, col) going upward. */
const stackHeightAt = (occupancy: Occupancy, row: number, col: number): 0 | 1 | 2 => {
  if (!occupiedAt(occupancy, row, col)) return 0;
  if (row - 1 < 0 || !occupancy[row - 1][col]) return 1;
  return 2; // treat 2+ uniformly as an unclimbable/unpushable wall unless ability-boosted
};

const findCrateAt = (crates: StackAttackCrate[], row: number, col: number) =>
  crates.find((crate) => crate.row === row && crate.col === col);

export const tryMoveHorizontal = (
  crates: StackAttackCrate[],
  position: StackAttackPlayerPosition,
  direction: -1 | 1,
  abilities: StackAttackMoveAbilities,
): MoveOutcome => {
  const occupancy = buildOccupancy(crates);
  const targetCol = position.col + direction;
  if (!isInBounds(position.row, targetCol)) return { type: 'blocked' };

  if (!occupancy[position.row][targetCol]) {
    return { type: 'walk', position: { row: position.row, col: targetCol } };
  }

  const height = stackHeightAt(occupancy, position.row, targetCol);
  const pushCol = targetCol + direction;
  const pushColClear1 = isInBounds(position.row, pushCol) && !occupancy[position.row][pushCol];
  const pushColClear2 =
    pushColClear1 && (position.row - 1 < 0 || !occupancy[position.row - 1][pushCol]);

  // Pushing takes priority whenever there's room, since it's the primary interaction.
  if (height === 1 && pushColClear1) {
    const crate = findCrateAt(crates, position.row, targetCol);
    if (crate) {
      const nextCrates = crates.map((c) => (c.id === crate.id ? { ...c, col: pushCol } : c));
      return { type: 'push', position: { row: position.row, col: targetCol }, crates: nextCrates };
    }
  }
  if (height === 2 && abilities.canPushStack && pushColClear2) {
    const base = findCrateAt(crates, position.row, targetCol);
    const top = findCrateAt(crates, position.row - 1, targetCol);
    if (base && top) {
      const nextCrates = crates.map((c) => {
        if (c.id === base.id || c.id === top.id) return { ...c, col: pushCol };
        return c;
      });
      return { type: 'push', position: { row: position.row, col: targetCol }, crates: nextCrates };
    }
  }

  // Fall back to climbing when pushing isn't possible (wall behind, or edge of grid).
  if (height === 1) {
    const aboveTarget = position.row - 1;
    if (aboveTarget >= 0 && !occupancy[aboveTarget][targetCol]) {
      return { type: 'climb', position: { row: aboveTarget, col: targetCol } };
    }
  }
  if (height === 2 && abilities.canClimbStack) {
    const aboveTarget = position.row - 2;
    if (aboveTarget >= 0 && !occupancy[aboveTarget][targetCol]) {
      return { type: 'climb', position: { row: aboveTarget, col: targetCol } };
    }
  }

  return { type: 'blocked' };
};

export const tryJump = (
  crates: StackAttackCrate[],
  position: StackAttackPlayerPosition,
): StackAttackPlayerPosition | null => {
  const aboveRow = position.row - 1;
  if (aboveRow < 0) return null;
  const occupancy = buildOccupancy(crates);
  if (occupancy[aboveRow][position.col]) return null;
  return { row: aboveRow, col: position.col };
};
