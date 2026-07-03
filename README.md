# Game Console

A small browser-based "game console" — a gallery of mini-games sharing one Vite + React + TypeScript app, with routing, i18n (English/Ukrainian), and a Mantine UI shell (header, footer, light/dark theme).

## Tech stack

- [Vite](https://vitejs.dev/) + React 19 + TypeScript
- [React Router](https://reactrouter.com/) — `/:lng` (gallery) and `/:lng/:gameId` (a game)
- [Mantine](https://mantine.dev/) — UI components and theming
- [react-i18next](https://react.i18next.com/) — English and Ukrainian translations
- [Vitest](https://vitest.dev/) + Testing Library
- ESLint (flat config) + Prettier

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL — it redirects to `/en`.

## Scripts

| Script            | Description                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`      | Start the Vite dev server                      |
| `npm run build`    | Typecheck, then build for production           |
| `npm run preview`  | Preview the production build locally           |
| `npm test`         | Run the Vitest test suite                       |
| `npm run lint`     | Run ESLint                                      |
| `npm run format`   | Format the codebase with Prettier               |
| `npm run update`   | Interactively check for outdated dependencies   |

## Project structure

```
src/
  App.tsx              # route tree (:lng gallery + :lng/:gameId game page)
  index.tsx             # entry point: MantineProvider, I18nextProvider, BrowserRouter, ErrorBoundary
  i18n.ts                # builds i18next resources from `common` + each game's own translations
  routes/
    LanguageLayout.tsx   # validates/guards the :lng param, renders AppLayout
    GalleryPage.tsx       # lists all registered games
    GamePage.tsx           # resolves :gameId, wraps the game in its own ErrorBoundary
  layout/
    AppLayout, Header, Footer, LanguageSwitcher, ThemeSwitcher  # each in its own folder
  components/
    ErrorBoundary/         # app-level and per-game crash fallback
  games/
    <game-id>/              # one folder per game — see each game's own README.md
  settings/                 # constants (per game, languages, theme, the games registry)
  types/                    # shared TypeScript types (per game, plus GameDefinition)
  locales/en, locales/uk     # the `common` namespace (header/footer/gallery/errors)
```

## Games

| Game | Route | Details |
| ---- | ----- | ------- |
| Ten Matcher | `/en/ten-matcher` | [src/games/ten-matcher/README.md](src/games/ten-matcher/README.md) |
| 2048 | `/en/2048` | [src/games/2048/README.md](src/games/2048/README.md) |
| Snake | `/en/snake` | [src/games/snake/README.md](src/games/snake/README.md) |
| Pac-Man | `/en/pacman` | [src/games/pacman/README.md](src/games/pacman/README.md) |
| Stack Attack | `/en/stack-attack` | [src/games/stack-attack/README.md](src/games/stack-attack/README.md) |

## Adding a new game

1. Create `src/games/<game-id>/` with the game component, `locales/en.json` + `locales/uk.json`, and an `index.ts` exporting a `GameDefinition` (`{ id, component, translations }`).
2. If the game needs constants, add `src/settings/<game-id>.ts`; if it needs types, add `src/types/<game-id>.ts` and re-export them from `src/types/index.ts`.
3. Register the game in `src/settings/games.ts` — the gallery and i18n resources pick it up automatically.
4. Route through `useTranslation('<game-id>')` for every string in the game — no hardcoded text, so both languages stay in sync.
5. Add a `README.md` in the game's folder (see the existing games for the expected shape) and add a row to the table above.

## Internationalization

Each game owns its own i18n namespace (its `id`), loaded from `locales/en.json` / `locales/uk.json` inside the game's folder. Shared chrome (header, footer, gallery, error fallback) lives in the `common` namespace under `src/locales/`. `src/i18n.ts` merges all of this into i18next's resources at startup — no per-game wiring needed beyond registering the game.

## Error handling

`src/components/ErrorBoundary` wraps the whole app (recoverable via "Try Again" or a full page reload) and, separately, each individual game (recoverable via "Try Again" or "Back to Games") — a crash in one game never takes down the gallery or the other games.
