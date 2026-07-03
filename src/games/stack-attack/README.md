# Stack Attack

A grid-based warehouse platformer: a crane drops crates down a ramp into a warehouse. Walk, climb, and push crates around while avoiding getting crushed or boxed in, and clear full rows for points.

## Rules

- The warehouse is a `STACK_ATTACK_COLS` × `STACK_ATTACK_ROWS` (10×12) grid.
- Crates emerge from a ramp in the top-right corner (visually sliding in) and then fall straight down under gravity, one cell per tick, stopping on the floor or on top of another crate.
- **Move**: walking into an empty cell moves you there.
- **Push**: walking into a single (unstacked) crate with empty space behind it pushes the crate forward and you follow into the vacated cell. Pushing takes priority whenever there's room — it's the primary interaction.
- **Climb**: walking into a single crate with nothing to push it into (a wall, or another crate) instead climbs you on top of it.
- **Jump**: hops straight up one cell if it's empty; you'll fall back down on the next tick unless something is now under you.
- **Row clear**: filling an entire row wall-to-wall clears it, everything above cascades down, and you score `STACK_ATTACK_BASE_ROW_SCORE` (100) points per row, doubled for each additional row cleared at once.
- **Crush**: a crate landing directly on your cell costs a life.
- **Boxed in**: if you're blocked on both sides and above with nowhere to go, that also costs a life.
- Losing a life respawns you at the bottom-center with a small cleared safe zone.
- You start with `STACK_ATTACK_INITIAL_LIVES` (3) lives; losing them all, or the grid filling to the top with nowhere left to spawn a crate, ends the game.
- Both the fall speed (down to `STACK_ATTACK_MIN_GRAVITY_TICK_MS`, 120ms/tick) and the spawn rate ramp up over time and with score (see `levelForProgress` in `StackAttack.tsx`).
- Highest score is persisted to `localStorage` under `stack-attack:highestScore`.

## Workers

Pick one before starting — each has a different movement/ability trade-off (`STACK_ATTACK_WORKERS` in `src/settings/stack-attack.ts`):

| Worker  | Trait                                                                        |
| ------- | ---------------------------------------------------------------------------- |
| Runner  | Can hold a direction key to keep moving, instead of pressing every step      |
| Reacher | Can climb all the way to the top of a two-crate stack, not just a single one |
| Carrier | Strong enough to push a two-crate stack sideways in one push                 |

## Controls

- Arrow keys: move / climb / push
- Up or Space: jump
- On-screen Left / Jump / Right buttons (same actions, for mouse/touch)

## Rendering notes

Game _logic_ runs on a fixed tick (gravity, spawning, row clears — see the `runTick` loop). _Rendering_ is decoupled from it: every crate and the player have a scheduled tween (`{fromRow, fromCol, toRow, toCol, startedAt, durationMs}`) that a `requestAnimationFrame` loop evaluates each frame, so motion stays continuous across the whole tick interval instead of snapping. Tick-driven moves (gravity) tween over the current tick's duration; player-initiated moves (walk/push/climb/jump) tween over a short fixed `STACK_ATTACK_INPUT_MOVE_DURATION_MS` (130ms) for a snappy feel; teleport-like events (respawn, row-clear reshuffle) snap instantly rather than sliding through a multi-cell jump.

## Files

- `StackAttack.tsx` — state machine (worker select → playing → game over), input handling, tick loop, render loop
- `engine.ts` — pure grid logic: gravity, row clears, crush/trap detection, respawn, move/push/climb/jump resolution (crates are entities with stable ids, not a plain occupancy grid, so they can be tracked and tweened across ticks)
- `render.ts` — canvas drawing: crates, the humanoid worker (hard hat, head, torso, limbs), the ramp
- `locales/en.json`, `locales/uk.json` — all UI strings, including worker names/descriptions
- `index.ts` — the `GameDefinition` registered in `src/settings/games.ts`

Constants live in `src/settings/stack-attack.ts`.
