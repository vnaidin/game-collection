import { Box, Button, Card, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  STACK_ATTACK_BASE_ROW_SCORE,
  STACK_ATTACK_CANVAS_HEIGHT,
  STACK_ATTACK_CANVAS_WIDTH,
  STACK_ATTACK_CELL_SIZE,
  STACK_ATTACK_COLS,
  STACK_ATTACK_GRAVITY_SPEEDUP_PER_LEVEL,
  STACK_ATTACK_HIGHEST_SCORE_STORAGE_KEY,
  STACK_ATTACK_INITIAL_GRAVITY_TICK_MS,
  STACK_ATTACK_INITIAL_LIVES,
  STACK_ATTACK_INITIAL_SPAWN_EVERY_TICKS,
  STACK_ATTACK_INPUT_MOVE_DURATION_MS,
  STACK_ATTACK_MIN_GRAVITY_TICK_MS,
  STACK_ATTACK_MIN_SPAWN_EVERY_TICKS,
  STACK_ATTACK_POINTS_PER_LEVEL,
  STACK_ATTACK_RAMP_HEIGHT,
  STACK_ATTACK_SLIDE_DURATION_MS,
  STACK_ATTACK_TICKS_PER_TIME_LEVEL,
  STACK_ATTACK_WORKERS,
} from '@/settings/stack-attack';
import type {
  StackAttackCrate,
  StackAttackFacing,
  StackAttackGameOverReason,
  StackAttackPhase,
  StackAttackPlayerPosition,
  StackAttackSlidingCrate,
  StackAttackTween,
  StackAttackVisualPosition,
  StackAttackWorkerId,
} from '@/types';
import {
  buildOccupancy,
  clearFullRows,
  didCrateLandOn,
  isSupported,
  isTopRowFull,
  isTrapped,
  respawnPlayer,
  stepCrateGravity,
  stepPlayerGravity,
  tryJump,
  tryMoveHorizontal,
} from './engine';
import { drawCrate, drawRamp, drawWorker, getSlidingCratePosition } from './render';

const HAT_COLORS: Record<StackAttackWorkerId, string> = {
  runner: '#4dabf7',
  reacher: '#69db7c',
  carrier: '#ffd43b',
};

const randomColumn = () => Math.floor(Math.random() * STACK_ATTACK_COLS);

const levelForProgress = (score: number, ticksElapsed: number): number => {
  const scoreLevel = Math.floor(score / STACK_ATTACK_POINTS_PER_LEVEL);
  const timeLevel = Math.floor(ticksElapsed / STACK_ATTACK_TICKS_PER_TIME_LEVEL);
  return Math.max(scoreLevel, timeLevel) + 1;
};

const gravityTickMsForLevel = (level: number): number =>
  Math.max(
    STACK_ATTACK_MIN_GRAVITY_TICK_MS,
    STACK_ATTACK_INITIAL_GRAVITY_TICK_MS - (level - 1) * STACK_ATTACK_GRAVITY_SPEEDUP_PER_LEVEL,
  );

const spawnEveryTicksForLevel = (level: number): number =>
  Math.max(
    STACK_ATTACK_MIN_SPAWN_EVERY_TICKS,
    STACK_ATTACK_INITIAL_SPAWN_EVERY_TICKS - Math.floor((level - 1) / 2),
  );

const createTween = (
  from: StackAttackVisualPosition,
  to: { row: number; col: number },
  now: number,
  durationMs: number,
): StackAttackTween => ({
  fromRow: from.row,
  fromCol: from.col,
  toRow: to.row,
  toCol: to.col,
  startedAt: now,
  durationMs,
});

const evaluateTween = (tween: StackAttackTween, now: number): StackAttackVisualPosition => {
  const progress =
    tween.durationMs <= 0 ? 1 : Math.min(1, (now - tween.startedAt) / tween.durationMs);
  return {
    row: tween.fromRow + (tween.toRow - tween.fromRow) * progress,
    col: tween.fromCol + (tween.toCol - tween.fromCol) * progress,
  };
};

function StackAttack() {
  const { t } = useTranslation('stack-attack');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<StackAttackPhase>('select');
  const [selectedWorkerId, setSelectedWorkerId] = useState<StackAttackWorkerId | null>(null);
  const [gameOverReason, setGameOverReason] = useState<StackAttackGameOverReason | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(STACK_ATTACK_INITIAL_LIVES);
  const [highestScore, setHighestScore] = useState(() => {
    const stored = localStorage.getItem(STACK_ATTACK_HIGHEST_SCORE_STORAGE_KEY);
    return stored ? parseInt(stored) : 0;
  });

  const worker =
    STACK_ATTACK_WORKERS.find((candidate) => candidate.id === selectedWorkerId) ?? null;
  const workerRef = useRef(worker);
  const cratesRef = useRef<StackAttackCrate[]>([]);
  const nextCrateIdRef = useRef(0);
  const playerRef = useRef<StackAttackPlayerPosition>({ row: 0, col: 0 });
  const playerTweenRef = useRef<StackAttackTween>(
    createTween({ row: 0, col: 0 }, { row: 0, col: 0 }, 0, 0),
  );
  const crateTweensRef = useRef<Map<number, StackAttackTween>>(new Map());
  const facingRef = useRef<StackAttackFacing>('right');
  const phaseRef = useRef<StackAttackPhase>('select');
  const spawnCounterRef = useRef(0);
  const nextSpawnColRef = useRef(randomColumn());
  const slidingCratesRef = useRef<StackAttackSlidingCrate[]>([]);
  const scoreRef = useRef(0);
  const ticksElapsedRef = useRef(0);

  useEffect(() => {
    workerRef.current = worker;
  }, [worker]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    if (score > highestScore) {
      setHighestScore(score);
      localStorage.setItem(STACK_ATTACK_HIGHEST_SCORE_STORAGE_KEY, score.toString());
    }
  }, [score, highestScore]);

  useEffect(() => {
    if (phase !== 'gameOver') return;
    if (gameOverReason === 'gridFull') {
      alert(t('gameOverGridFullMessage', { score }));
    } else {
      alert(t('gameOverMessage', { score }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const snapPlayer = (position: StackAttackPlayerPosition, now: number) => {
    playerTweenRef.current = createTween(position, position, now, 0);
  };

  const startRun = useCallback((workerId: StackAttackWorkerId) => {
    const now = performance.now();
    const respawn = respawnPlayer([]);
    cratesRef.current = respawn.crates;
    nextCrateIdRef.current = 0;
    playerRef.current = respawn.position;
    snapPlayer(respawn.position, now);
    crateTweensRef.current = new Map();
    facingRef.current = 'right';
    spawnCounterRef.current = 0;
    nextSpawnColRef.current = randomColumn();
    slidingCratesRef.current = [];
    scoreRef.current = 0;
    ticksElapsedRef.current = 0;
    setSelectedWorkerId(workerId);
    setScore(0);
    setLevel(1);
    setLives(STACK_ATTACK_INITIAL_LIVES);
    setGameOverReason(null);
    setPhase('playing');
  }, []);

  const handleNewGame = () => {
    if (selectedWorkerId) startRun(selectedWorkerId);
  };

  const handleChangeWorker = () => {
    setSelectedWorkerId(null);
    setPhase('select');
  };

  const handleLifeLoss = useCallback(() => {
    const now = performance.now();
    const respawn = respawnPlayer(cratesRef.current);
    cratesRef.current = respawn.crates;
    playerRef.current = respawn.position;
    snapPlayer(respawn.position, now);
    setLives((previousLives) => {
      const nextLives = previousLives - 1;
      if (nextLives <= 0) {
        setGameOverReason('lives');
        setPhase('gameOver');
        return 0;
      }
      return nextLives;
    });
  }, []);

  const handleMove = useCallback((direction: -1 | 1) => {
    if (phaseRef.current !== 'playing' || !workerRef.current) return;
    facingRef.current = direction === -1 ? 'left' : 'right';
    const previousCrates = cratesRef.current;
    const outcome = tryMoveHorizontal(
      previousCrates,
      playerRef.current,
      direction,
      workerRef.current,
    );
    if (outcome.type === 'blocked') return;

    const now = performance.now();
    if (outcome.type === 'push') {
      outcome.crates.forEach((crate) => {
        const prev = previousCrates.find((c) => c.id === crate.id);
        if (prev && (prev.row !== crate.row || prev.col !== crate.col)) {
          const existingTween = crateTweensRef.current.get(crate.id);
          const fromVisual = existingTween ? evaluateTween(existingTween, now) : prev;
          crateTweensRef.current.set(
            crate.id,
            createTween(fromVisual, crate, now, STACK_ATTACK_INPUT_MOVE_DURATION_MS),
          );
        }
      });
      cratesRef.current = outcome.crates;
    }

    const fromVisual = evaluateTween(playerTweenRef.current, now);
    playerRef.current = outcome.position;
    playerTweenRef.current = createTween(
      fromVisual,
      outcome.position,
      now,
      STACK_ATTACK_INPUT_MOVE_DURATION_MS,
    );
  }, []);

  const handleJump = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const next = tryJump(cratesRef.current, playerRef.current);
    if (!next) return;
    const now = performance.now();
    const fromVisual = evaluateTween(playerTweenRef.current, now);
    playerRef.current = next;
    playerTweenRef.current = createTween(
      fromVisual,
      next,
      now,
      STACK_ATTACK_INPUT_MOVE_DURATION_MS,
    );
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat && !workerRef.current?.allowKeyRepeat) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleMove(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleMove(1);
      } else if (event.key === 'ArrowUp' || event.key === ' ') {
        if (event.repeat) return;
        event.preventDefault();
        handleJump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, handleJump]);

  // Fixed-step game logic: gravity, hazards, row clears, spawn pacing.
  useEffect(() => {
    if (phase !== 'playing') return;
    let timeoutId: ReturnType<typeof setTimeout>;

    const runTick = () => {
      ticksElapsedRef.current += 1;
      const currentLevel = levelForProgress(scoreRef.current, ticksElapsedRef.current);
      setLevel((previousLevel) => (previousLevel === currentLevel ? previousLevel : currentLevel));
      const tickDuration = gravityTickMsForLevel(currentLevel);
      const now = performance.now();

      const previousCrates = cratesRef.current;
      const crates = stepCrateGravity(previousCrates);
      cratesRef.current = crates;
      crates.forEach((crate) => {
        const prev = previousCrates.find((c) => c.id === crate.id);
        if (prev && (prev.row !== crate.row || prev.col !== crate.col)) {
          const existingTween = crateTweensRef.current.get(crate.id);
          const fromVisual = existingTween ? evaluateTween(existingTween, now) : prev;
          crateTweensRef.current.set(crate.id, createTween(fromVisual, crate, now, tickDuration));
        }
      });

      if (didCrateLandOn(previousCrates, crates, playerRef.current)) {
        handleLifeLoss();
      } else {
        const occupancy = buildOccupancy(crates);
        const previousPlayerPosition = playerRef.current;
        const position = isSupported(occupancy, previousPlayerPosition)
          ? previousPlayerPosition
          : stepPlayerGravity(occupancy, previousPlayerPosition);
        if (
          position.row !== previousPlayerPosition.row ||
          position.col !== previousPlayerPosition.col
        ) {
          const fromVisual = evaluateTween(playerTweenRef.current, now);
          playerTweenRef.current = createTween(fromVisual, position, now, tickDuration);
        }
        playerRef.current = position;

        if (isTrapped(occupancy, position)) {
          handleLifeLoss();
        } else {
          const clearResult = clearFullRows(cratesRef.current, position);
          if (clearResult.clearedCount > 0) {
            cratesRef.current = clearResult.crates;
            playerRef.current = { ...position, row: clearResult.playerRow };
            // Row-clear reshuffles many cells at once; snap instead of tweening through it.
            snapPlayer(playerRef.current, now);
            clearResult.crates.forEach((crate) => {
              crateTweensRef.current.set(crate.id, createTween(crate, crate, now, 0));
            });
            const bonus = STACK_ATTACK_BASE_ROW_SCORE * 2 ** (clearResult.clearedCount - 1);
            setScore((previousScore) => previousScore + bonus);
          }
        }
      }

      spawnCounterRef.current += 1;
      const spawnEveryTicks = spawnEveryTicksForLevel(currentLevel);
      if (spawnCounterRef.current >= spawnEveryTicks) {
        spawnCounterRef.current = 0;
        slidingCratesRef.current = [
          ...slidingCratesRef.current,
          {
            id: nextCrateIdRef.current++,
            col: nextSpawnColRef.current,
            startedAt: now,
            durationMs: STACK_ATTACK_SLIDE_DURATION_MS,
          },
        ];
        nextSpawnColRef.current = randomColumn();
      }

      if (isTopRowFull(cratesRef.current)) {
        setGameOverReason('gridFull');
        setPhase('gameOver');
      }

      timeoutId = setTimeout(runTick, tickDuration);
    };

    timeoutId = setTimeout(
      runTick,
      gravityTickMsForLevel(levelForProgress(scoreRef.current, ticksElapsedRef.current)),
    );
    return () => clearTimeout(timeoutId);
  }, [phase, handleLifeLoss]);

  // Continuous render loop: draws each entity at its tween-evaluated position every frame,
  // so motion stays fluid across the whole tick interval instead of pausing between ticks.
  useEffect(() => {
    let rafId: number;

    const frame = (now: number) => {
      const stillSliding: StackAttackSlidingCrate[] = [];
      slidingCratesRef.current.forEach((sliding) => {
        const progress = (now - sliding.startedAt) / sliding.durationMs;
        if (progress >= 1) {
          const occupancy = buildOccupancy(cratesRef.current);
          if (!occupancy[0][sliding.col]) {
            cratesRef.current = [
              ...cratesRef.current,
              { id: sliding.id, row: 0, col: sliding.col },
            ];
            crateTweensRef.current.set(
              sliding.id,
              createTween({ row: 0, col: sliding.col }, { row: 0, col: sliding.col }, now, 0),
            );
          }
        } else {
          stillSliding.push(sliding);
        }
      });
      slidingCratesRef.current = stillSliding;

      const currentIds = new Set<number>();
      cratesRef.current.forEach((crate) => {
        currentIds.add(crate.id);
        if (!crateTweensRef.current.has(crate.id)) {
          crateTweensRef.current.set(crate.id, createTween(crate, crate, now, 0));
        }
      });
      for (const id of crateTweensRef.current.keys()) {
        if (!currentIds.has(id)) crateTweensRef.current.delete(id);
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#dce4ec';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawRamp(ctx);

        ctx.strokeStyle = '#c3cdd6';
        ctx.lineWidth = 1;
        for (let col = 1; col < STACK_ATTACK_COLS; col++) {
          ctx.beginPath();
          ctx.moveTo(col * STACK_ATTACK_CELL_SIZE, STACK_ATTACK_RAMP_HEIGHT);
          ctx.lineTo(col * STACK_ATTACK_CELL_SIZE, canvas.height);
          ctx.stroke();
        }

        cratesRef.current.forEach((crate) => {
          const tween = crateTweensRef.current.get(crate.id);
          const visual = tween ? evaluateTween(tween, now) : crate;
          drawCrate(
            ctx,
            visual.col * STACK_ATTACK_CELL_SIZE,
            STACK_ATTACK_RAMP_HEIGHT + visual.row * STACK_ATTACK_CELL_SIZE,
          );
        });

        slidingCratesRef.current.forEach((sliding) => {
          const progress = Math.min(1, (now - sliding.startedAt) / sliding.durationMs);
          const pos = getSlidingCratePosition(sliding.col, progress);
          drawCrate(ctx, pos.x - STACK_ATTACK_CELL_SIZE / 2, pos.y - STACK_ATTACK_CELL_SIZE / 2);
        });

        if (phaseRef.current === 'playing') {
          ctx.fillStyle = 'rgba(250, 176, 5, 0.6)';
          ctx.beginPath();
          const markerX =
            nextSpawnColRef.current * STACK_ATTACK_CELL_SIZE + STACK_ATTACK_CELL_SIZE / 2;
          ctx.moveTo(markerX - 6, STACK_ATTACK_RAMP_HEIGHT - 4);
          ctx.lineTo(markerX + 6, STACK_ATTACK_RAMP_HEIGHT - 4);
          ctx.lineTo(markerX, STACK_ATTACK_RAMP_HEIGHT + 6);
          ctx.closePath();
          ctx.fill();
        }

        if (workerRef.current) {
          const playerVisual = evaluateTween(playerTweenRef.current, now);
          drawWorker(
            ctx,
            playerVisual.col * STACK_ATTACK_CELL_SIZE,
            STACK_ATTACK_RAMP_HEIGHT + playerVisual.row * STACK_ATTACK_CELL_SIZE,
            facingRef.current,
            HAT_COLORS[workerRef.current.id],
          );
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <Stack align="center" gap="sm" py="md" className="StackAttack">
      <Title order={1}>{t('title')}</Title>

      {phase === 'select' && (
        <Stack align="center" gap="md">
          <Title order={2}>{t('selectWorkerTitle')}</Title>
          <Text ta="center" maw={420}>
            {t('instructions')}
          </Text>
          <SimpleGrid cols={{ base: 1, sm: 3 }}>
            {STACK_ATTACK_WORKERS.map((workerConfig) => (
              <Card key={workerConfig.id} withBorder padding="lg" radius="md" w={220}>
                <Stack align="center" gap="xs">
                  <Title order={4}>{t(`workers.${workerConfig.id}.name`)}</Title>
                  <Text size="sm" ta="center">
                    {t(`workers.${workerConfig.id}.description`)}
                  </Text>
                  <Button onClick={() => startRun(workerConfig.id)} fullWidth>
                    {t(`workers.${workerConfig.id}.name`)}
                  </Button>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>
      )}

      {phase !== 'select' && (
        <>
          <Title order={2}>{t('score', { score })}</Title>
          <Title order={2}>{t('highestScore', { score: highestScore })}</Title>
          <Group>
            <Text>{t('lives', { count: lives })}</Text>
            <Text>{t('level', { level })}</Text>
          </Group>
          <Box style={{ border: '1px solid var(--mantine-color-default-border)' }}>
            <canvas
              ref={canvasRef}
              width={STACK_ATTACK_CANVAS_WIDTH}
              height={STACK_ATTACK_CANVAS_HEIGHT}
            />
          </Box>
          <Group>
            <Button size="sm" onClick={() => handleMove(-1)}>
              {t('moveLeft')}
            </Button>
            <Button size="sm" onClick={handleJump}>
              {t('jump')}
            </Button>
            <Button size="sm" onClick={() => handleMove(1)}>
              {t('moveRight')}
            </Button>
          </Group>
          <Group>
            <Button onClick={handleNewGame} variant="light">
              {t('newGame')}
            </Button>
            <Button onClick={handleChangeWorker} variant="subtle">
              {t('changeWorker')}
            </Button>
          </Group>
        </>
      )}
    </Stack>
  );
}

export default StackAttack;
