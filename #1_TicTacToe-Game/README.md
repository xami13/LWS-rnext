# Tic-Tac-Toe (React)

![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.4.0-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.19-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-10.16.0-4B32C3?style=flat-square&logo=eslint&logoColor=white)

A client-side 3×3 Tic-Tac-Toe game built with React 19, Vite 8, and Tailwind CSS v3, featuring turn tracking, win detection, and full move-history time travel.

## Features

- Interactive 3×3 grid blocking moves on occupied cells or after a win.
- Automatic winner detection across all 8 winning lines (3 rows, 3 columns, 2 diagonals).
- Time-travel move list (`Go to start the game`, `Go to the move #N`) that restores any past turn.
- Branching history: making a new move after jumping back discards future moves.
- Utility-first styling compiled with Tailwind CSS v3 and PostCSS.

## Quick Start

Requires Node.js and npm. Run from this folder:

```bash
cd tic-tac-toe
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`). Build for production with `npm run build`, preview the build with `npm run preview`, or lint with `npm run lint`.

## 1. How It Works

Every click creates a fresh copy of the 9-cell board array instead of mutating it in place, then appends that snapshot to a `history` list inside `Game`. Because every turn is saved as an immutable snapshot (a read-only copy), jumping to an earlier turn only moves a `currentMove` index pointer. The board re-renders from `history[currentMove]`, and `calculateWinner` checks the 8 winning triples on each render.

```mermaid
flowchart TD
    Main["main.jsx (React Root)"] -->|"renders"| Game["Game (owns history, currentMove, xIsNext)"]
    Game -->|"xIsNext, currentSquares, onPlay"| Board["Board (grid & status)"]
    Board -->|"calls"| Calc["calculateWinner(squares)"]
    Board -->|"value, onSquareClick x9"| Square["Square (button)"]
    Square -.->|"onSquareClick"| Board
    Board -.->|"onPlay(nextSquares)"| Game
```

## 2. Project Structure

```text
#1_TicTacToe-Game/
├── README.md                  # This guide
└── tic-tac-toe/               # Runnable Vite + React app
    ├── index.html             # HTML shell with #root mount point
    ├── package.json           # Dependencies and npm scripts
    ├── vite.config.js         # Vite + React plugin config
    ├── tailwind.config.js     # Tailwind v3 content globs
    ├── postcss.config.js      # PostCSS (tailwindcss + autoprefixer)
    ├── eslint.config.js       # ESLint flat config
    ├── public/                # Static icons (favicon.svg, icons.svg)
    └── src/
        ├── main.jsx           # Entry point; mounts <Game /> in StrictMode
        ├── index.css          # Tailwind v3 @tailwind directives
        ├── App.jsx            # Square, Board, calculateWinner, Game
        ├── App.css            # Unused Vite starter stylesheet
        └── assets/            # Unused Vite starter images
```

Key files: [`main.jsx`](./tic-tac-toe/src/main.jsx), [`App.jsx`](./tic-tac-toe/src/App.jsx), [`index.css`](./tic-tac-toe/src/index.css), [`index.html`](./tic-tac-toe/index.html), [`vite.config.js`](./tic-tac-toe/vite.config.js), [`tailwind.config.js`](./tic-tac-toe/tailwind.config.js), [`postcss.config.js`](./tic-tac-toe/postcss.config.js), [`eslint.config.js`](./tic-tac-toe/eslint.config.js).

## 3. Architecture & Key Decisions

1. **Lifted state in [`Game`](./tic-tac-toe/src/App.jsx#L93-L146):** All game state (`history`, `xIsNext`, `currentMove`) lives in the top component so `<Board />` and the move-history `<ol>` stay synchronized from one source of truth.
2. **Immutable snapshots for time travel:** [`Board.handleClick`](./tic-tac-toe/src/App.jsx#L26-L35) clones the grid with `squares.slice()` before writing `"X"` or `"O"`. [`Game.handlePlay`](./tic-tac-toe/src/App.jsx#L99-L104) trims future history via `history.slice(0, currentMove + 1)` so replaying from an earlier turn creates a clean branch:

   ```jsx
   const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
   setHistory(nextHistory);
   setCurrentMove(nextHistory.length - 1);
   ```

3. **Pure win-checking helper:** [`calculateWinner`](./tic-tac-toe/src/App.jsx#L73-L91) is a standalone function with no React dependency, scanning 8 index triples and returning `"X"`, `"O"`, or `null`.
4. **Stateless child components:** [`Square`](./tic-tac-toe/src/App.jsx#L10-L19) renders a single `<button>` (`h-12 w-12`), and [`Board`](./tic-tac-toe/src/App.jsx#L21-L69) derives `status` each render without duplicating winner state.
5. **Tailwind v3 via PostCSS:** [`index.css`](./tic-tac-toe/src/index.css) uses `@tailwind base; @tailwind components; @tailwind utilities;`, wired through [`postcss.config.js`](./tic-tac-toe/postcss.config.js) (`tailwindcss` + `autoprefixer`) and [`tailwind.config.js`](./tic-tac-toe/tailwind.config.js).

## 4. Known Issues & Engineering Notes

| Area | Tag | Observation | Impact / Fix |
| --- | --- | --- | --- |
| [`Board`](./tic-tac-toe/src/App.jsx#L21-L25) | **Code issue** | No draw/tie check when all 9 cells are filled with no winner. | Status keeps displaying `"Next player: O"` after move 9. Fix: check `squares.every(Boolean)` before falling back to next player. |
| [`Game`](./tic-tac-toe/src/App.jsx#L95-L96) | **Code issue** | `xIsNext` is stored in `useState` alongside `currentMove`. | Duplicates derivable state and requires syncing in both `handlePlay` and `jumpTo`. Fix: compute `const xIsNext = currentMove % 2 === 0;`. |
| [`Board`](./tic-tac-toe/src/App.jsx#L40-L65) | **Design note** | All 9 `<Square />` elements are hardcoded across 3 `flex` rows. | Minor readability/DRY trade-off; works reliably for fixed 3×3 grids. |
| [`package.json`](./tic-tac-toe/package.json) | **Config note** | `@tailwindcss/vite` (`4.3.5`) is in `devDependencies` alongside Tailwind v3 (`3.4.19`), but unused in [`vite.config.js`](./tic-tac-toe/vite.config.js). | Dead dependency; safe to remove if staying on Tailwind v3. |
| [`src/`](./tic-tac-toe/src) | **Config note** | `src/App.css` and `src/assets/*` are unused Vite starter files. | No runtime impact; safe to delete for a cleaner repo. |

## 5. Scripts & Verification

Exact scripts from [`tic-tac-toe/package.json`](./tic-tac-toe/package.json):

| Command | Runs | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start local development server with HMR (hot reload). |
| `npm run build` | `vite build` | Bundle production assets into `dist/`. |
| `npm run lint` | `eslint .` | Lint project files using [`eslint.config.js`](./tic-tac-toe/eslint.config.js). |
| `npm run preview` | `vite preview` | Serve the production `dist/` bundle locally. |

> [!NOTE]
> **Provenance:** `#1_TicTacToe-Game` · Audited `2026-12-21` · App folder: `./tic-tac-toe` · Checks: static inspection + PowerShell README link/Mermaid/version audit (no `npm run build` or `npm run lint` executed in this audit).
