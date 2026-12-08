# Tic-Tac-Toe Game — React + Vite + Tailwind CSS v3 Engineering Guide

![React 19](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite 8](https://img.shields.io/badge/Vite-8.4.0-646CFF?style=flat-square&logo=vite&logoColor=white) ![Tailwind CSS v3](https://img.shields.io/badge/Tailwind_CSS-v3.4.19-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![Phase 1 Core](https://img.shields.io/badge/Phase_1_Core-Complete-2EA043?style=flat-square) ![Time Travel](https://img.shields.io/badge/Feature-Time_Travel-4B32C3?style=flat-square)

> **Concise software-design guide and visual build walkthrough** for **Project 1 (Tic-Tac-Toe with Time-Travel History)** from *Learn with Sumit — Reactive Accelerator* (based on the official React tutorial).

Think of building a **snap-together LEGO Tic-Tac-Toe board** ([`tic-tac-toe/`](./tic-tac-toe)) equipped with a **Polaroid Time Machine**: every move photographs the board into an immutable album (`history`), letting players jump backward to any turn or branch into a new timeline.

This guide blends four lenses:
- **Senior Software Design** — lifting state up, unidirectional data flow, immutability, pure helper isolation, and keyed reconciliation.
- **Beginner Clarity (ELI5)** — one crisp analogy paired with the exact React term.
- **The 80/20 Principle** — the vital 20% of React state mechanics powering 80%+ of interactive UI apps.
- **The Feynman Technique** — analogy -> exact concept -> visual diagram -> real pitfall.

## Workspace Layout at a Glance

| Path | Purpose | Role |
| --- | --- | --- |
| [`./REQUIREMENTS.md`](./REQUIREMENTS.md) | Formal Phase 1 (`Must`) & Phase 2 (`Should`) functional, non-functional, and test specifications | Requirement baseline |
| [`./tic-tac-toe/`](./tic-tac-toe) | Active **React 19 + Vite 8 + Tailwind CSS v3** application | Active project |

## Table of Contents

- [Quick Start](#quick-start)
- [1. The 80/20 Cheat Sheet](#1-the-8020-cheat-sheet)
- [2. How the App Boots and Project Structure](#2-how-the-app-boots-and-project-structure)
- [3. Software Architecture and Design Decisions](#3-software-architecture-and-design-decisions)
- [4. Concise Step-by-Step Build Walkthrough](#4-concise-step-by-step-build-walkthrough)
- [5. Real Debugging Traps and Engineering Lessons](#5-real-debugging-traps-and-engineering-lessons)
- [6. Verification and Requirements Scorecard](#6-verification-and-requirements-scorecard)

## Quick Start

```bash
cd tic-tac-toe     # Enter the React app directory
npm install        # Install dependencies
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run lint       # Run ESLint static analysis
npm run build      # Build optimized production bundle into dist/
```

> [!TIP]
> Play 4–5 moves, click an earlier move in the right-hand history panel to rewind the board, then click a different empty square to watch **timeline branching** discard the abandoned future moves live.

## 1. The 80/20 Cheat Sheet

Just **5 core React concepts** explain 80%+ of [`tic-tac-toe/`](./tic-tac-toe):

```mermaid
flowchart TD
    Root["React Tic-Tac-Toe App"]
    C1["1. Functional Components - Reusable LEGO bricks"]
    C2["2. Props - Sticky notes passed DOWN"]
    C3["3. State (useState) - App memory in one place"]
    C4["4. Immutability - Photocopy before drawing"]
    C5["5. Lifting State Up - One Boss Brain syncs all"]

    Root --> C1
    Root --> C2
    Root --> C3
    Root --> C4
    Root --> C5
    C5 -->|"owns"| C3
    C3 -->|"updates safely via"| C4
    C5 -->|"sends data via"| C2
    C2 -->|"configures"| C1
```

| # | Beginner Analogy (ELI5) | Exact Technical Term | Where It Lives in `./tic-tac-toe/` |
| --- | --- | --- | --- |
| **1** | Reusable LEGO bricks | **Functional Components** | `Square`, `Board`, `Game` in [`src/App.jsx`](./tic-tac-toe/src/App.jsx) |
| **2** | Sticky notes handed parent -> child | **Props & ES6 Destructuring** | `{ value, onSquareClick }`, `{ xIsNext, squares, onPlay }` |
| **3** | The game's active memory | **State (`useState` Hook)** | `history`, `xIsNext`, `currentMove` inside `Game` |
| **4** | Photocopying a board before marking `X` | **Immutability & Shallow Copy** | `squares.slice()` and `[...history.slice(0, currentMove + 1), nextSquares]` |
| **5** | One coach holding the master clipboard | **Lifting State Up & Unidirectional Data Flow** | `Game` owns state, sends snapshots down to `Board` & `Square` |

## 2. How the App Boots and Project Structure

### 2.1 Boot and Tailwind CSS v3 Compilation Pipeline

```mermaid
flowchart LR
    Browser["Browser requests localhost:5173"]
    HTML["index.html (div#root + /src/main.jsx)"]
    Vite["Vite 8 Dev Server (@vitejs/plugin-react)"]
    Main["src/main.jsx (createRoot + StrictMode mounts Game)"]
    CSS["src/index.css (@tailwind base, components, utilities)"]
    PostCSS["postcss.config.js + tailwind.config.js (Tailwind v3 + Autoprefixer)"]
    App["src/App.jsx (Square, Board, calculateWinner, export default Game)"]
    Screen["Live Tic-Tac-Toe UI + Move History Panel"]

    Browser --> HTML
    HTML -->|"loads module"| Vite
    Vite --> Main
    Main -->|"imports CSS"| CSS
    CSS -->|"compiled via PostCSS"| PostCSS
    Main -->|"renders Game"| App
    PostCSS --> Screen
    App --> Screen
```

### 2.2 Annotated File Map

```text
tic-tac-toe/
├── index.html                   # Entry HTML with <div id="root"> and /src/main.jsx script
├── package.json                 # React 19.3.1, Vite 8.4.0, Tailwind CSS 3.4.19, PostCSS 8.5.34
├── vite.config.js               # Registers @vitejs/plugin-react and serve-only devtools
├── postcss.config.js            # Runs tailwindcss + autoprefixer PostCSS pipeline
├── tailwind.config.js           # Scans ./index.html and ./src/**/*.{js,ts,jsx,tsx}
├── eslint.config.js             # ESLint 10 flat config (js, react-hooks, react-refresh)
├── public/                      # Vite default static icons (favicon.svg, icons.svg)
└── src/
    ├── main.jsx                 # Mounts <Game /> from ./App.jsx inside <StrictMode>
    ├── index.css                # Tailwind v3 directives (@tailwind base/components/utilities)
    ├── App.jsx                  # Complete Phase 1 game: Square, Board, calculateWinner, Game
    ├── App.css                  # Unused Vite starter stylesheet (not imported)
    └── assets/                  # Unused Vite starter assets (hero.png, react.svg, vite.svg)
```

## 3. Software Architecture and Design Decisions

### 3.1 Component Hierarchy and Unidirectional Data Flow

Data flows **down** via props (solid arrows), while user interactions travel **up** via callback functions (dotted arrows):

```mermaid
flowchart TD
    Game["Game - Stateful Root (Owns history, xIsNext, currentMove)"]
    Board["Board - Controlled 3x3 Grid & Status Banner"]
    History["Move History Panel (Ordered List ol)"]
    Referee["calculateWinner(squares) - Pure Helper"]

    S0["Square 0"]
    S1["Square 1"]
    S2["Square 2"]
    SRest["Square 3 ... Square 8"]

    Game -->|"Props DOWN: xIsNext, currentSquares, onPlay"| Board
    Game -->|"Maps history into keyed li buttons"| History

    Board -->|"Props DOWN: value, onSquareClick"| S0
    Board -->|"Props DOWN: value, onSquareClick"| S1
    Board -->|"Props DOWN: value, onSquareClick"| S2
    Board -->|"Props DOWN: value, onSquareClick"| SRest
    Board -.->|"calls"| Referee

    S0 -.->|"Callback UP: onSquareClick()"| Board
    Board -.->|"Callback UP: onPlay(nextSquares)"| Game
    History -.->|"Callback UP: jumpTo(move)"| Game
```

### 3.2 Five Key Design Decisions

1. **Lifting State Up to `Game`** — Keeping `history`, `currentMove`, and `xIsNext` in [`Game`](./tic-tac-toe/src/App.jsx#L93-L146) ensures the 3×3 board and the move-history panel always read from one synchronized source of truth (`currentSquares = history[currentMove]`).
2. **Immutable Snapshots (`squares.slice()` + Spread)** — Every move clones the 9-cell array before writing `"X"` or `"O"`, and `handlePlay` clones `history.slice(0, currentMove + 1)` before appending `nextSquares`, keeping every historical snapshot intact for time travel.
3. **Stateless Controlled `Square` + Guard Clause in `Board`** — [`Square`](./tic-tac-toe/src/App.jsx#L10-L19) owns zero state; [`Board`](./tic-tac-toe/src/App.jsx#L21-L69) centralizes the guard (`if (squares[i] || calculateWinner(squares)) return`) so occupied cells and won boards are immediately locked.
4. **Pure Referee Function (`calculateWinner`)** — Keeping [`calculateWinner`](./tic-tac-toe/src/App.jsx#L73-L91) outside all components makes win detection deterministic, side-effect-free, and trivially unit-testable.
5. **Keyed History List & Side-by-Side Flexbox Shell** — `history.map((squares, move) => ...)` assigns `key={move}` to every `<li>` for clean React reconciliation, while Tailwind Flexbox (`flex justify-center p-4` + `mr-16`) cleanly pairs `<Board />` beside `<ol>{moves}</ol>`.

## 4. Concise Step-by-Step Build Walkthrough

*Milestones below are **inferred from the codebase** (git history added `proj1` in a single commit).*

```mermaid
flowchart TD
    S1["Step 1: Scaffold React 19 + Vite 8 app in tic-tac-toe/"]
    S2["Step 2: Configure Tailwind CSS v3 (tailwind.config.js + postcss.config.js + @tailwind directives)"]
    S3["Step 3: Build stateless Square({ value, onSquareClick }) & 3x3 Board JSX"]
    S4["Step 4: Add Board status banner, handleClick(i) guard & pure calculateWinner(squares)"]
    S5["Step 5: Lift state to Game() (history, xIsNext, currentMove, handlePlay)"]
    S6["Step 6: Add Time Travel (jumpTo, history.map), Tailwind layout & mount Game in main.jsx"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

- **Step 1 — Scaffold:** Created the Vite + React 19 app inside [`tic-tac-toe/`](./tic-tac-toe) with [`vite.config.js`](./tic-tac-toe/vite.config.js) (`@vitejs/plugin-react`) and [`eslint.config.js`](./tic-tac-toe/eslint.config.js).
- **Step 2 — Tailwind CSS v3 Pipeline:** Installed `tailwindcss` (`^3.4.19`), `postcss`, and `autoprefixer`; wired [`postcss.config.js`](./tic-tac-toe/postcss.config.js), content globs in [`tailwind.config.js`](./tic-tac-toe/tailwind.config.js), and the 3 `@tailwind` directives in [`src/index.css`](./tic-tac-toe/src/index.css).
- **Step 3 — Presentational Building Blocks:** Built [`Square`](./tic-tac-toe/src/App.jsx#L10-L19) (`h-12 w-12` button rendering `{value}`) and composed 9 `<Square />` instances across 3 `flex` rows inside [`Board`](./tic-tac-toe/src/App.jsx#L46-L68) wrapped in a JSX Fragment (`<>...</>`).
- **Step 4 — Game Rules & Referee:** Added the derived `status` banner (`Winner: ...` vs. `Next player: ...`), `handleClick(i)` with its early-return guard + `squares.slice()` copy, and the standalone 8-line [`calculateWinner`](./tic-tac-toe/src/App.jsx#L73-L91) helper.
- **Step 5 — Lifting State Up:** Created default-exported [`Game`](./tic-tac-toe/src/App.jsx#L93-L106) holding `history` (`[Array(9).fill(null)]`), `xIsNext` (`true`), and `currentMove` (`0`), deriving `currentSquares = history[currentMove]` and implementing `handlePlay(nextSquares)` with `history.slice(0, currentMove + 1)` branching.
- **Step 6 — Time Travel, Styling & Mount:** Implemented `jumpTo(move)` (`setXIsNext(move % 2 === 0)`), mapped `history` into keyed dark-pill `<button>` list items, styled the side-by-side Flexbox layout, and mounted `<Game />` in [`src/main.jsx`](./tic-tac-toe/src/main.jsx).

## 5. Real Debugging Traps and Engineering Lessons

```mermaid
flowchart TD
    Start["Updating a Square Inside Board.handleClick(i)"]

    subgraph Bad["TRAP: Direct In-Place Array Mutation"]
        B1["squares[i] = 'X' mutates currentSquares directly"]
        B2["Past snapshot in history[currentMove] is silently corrupted"]
        B3["Same array reference can skip React re-renders & breaks Time Travel"]
        B1 -.->|"overwrites past"| B2 -.->|"breaks UI"| B3
    end

    subgraph Good["FIX: Immutable Shallow Copy via .slice()"]
        G1["const nextSquares = squares.slice() creates new array reference"]
        G2["nextSquares[i] = 'X' edits only the fresh copy"]
        G3["Old history pages stay intact & React reconciles cleanly"]
        G1 --> G2 --> G3
    end

    Start --> Bad
    Start --> Good
```

> [!WARNING]
> **Never invoke parameterized event handlers directly in JSX.** Writing `onSquareClick={handleClick(0)}` calls `handleClick` *during render* (causing an infinite loop). Always pass a closure: `onSquareClick={() => handleClick(0)}`.

| Trap / Common Pitfall | Root Cause | Exact Fix |
| --- | --- | --- |
| **Missing `{ }` on component props** *(Common pitfall)* | React passes one `props` object; `Square(value, onSquareClick)` assigns the whole object to `value`. | Always destructure props: `function Square({ value, onSquareClick })`. |
| **Flat initial `history` array** *(Common pitfall)* | `useState(Array(9).fill(null))` makes `history[0]` equal to `null` instead of a 9-slot board. | Wrap in outer array: `useState([Array(9).fill(null)])`. |
| **Direct board mutation (`squares[i] = "X"`)** *(Common pitfall)* | Mutating state in place corrupts earlier snapshots stored in `history`. | Clone first with `const nextSquares = squares.slice()`. |
| **Immediate handler execution during render** *(Common pitfall)* | Passing `handleClick(0)` or `jumpTo(move)` executes immediately instead of waiting for clicks. | Wrap parameterized callbacks in arrow closures: `() => handleClick(0)`. |
| **False win on 3 empty squares** *(Common pitfall)* | Checking `squares[a] === squares[b] === squares[c]` returns `true` when all three are `null`. | Guard with truthiness first: `if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c])`. |
| **Unused v4 package in v3 PostCSS app** *(Observed in codebase)* | [`package.json`](./tic-tac-toe/package.json) includes `@tailwindcss/vite`, while [`vite.config.js`](./tic-tac-toe/vite.config.js) uses PostCSS + Tailwind v3 (`^3.4.19`). | Keep Tailwind v3 configured via [`postcss.config.js`](./tic-tac-toe/postcss.config.js) & [`tailwind.config.js`](./tic-tac-toe/tailwind.config.js) (or remove unused `@tailwindcss/vite`). |

## 6. Verification and Requirements Scorecard

Audited directly against [`REQUIREMENTS.md`](./REQUIREMENTS.md) and [`src/App.jsx`](./tic-tac-toe/src/App.jsx):

### Phase 1 — Core Tutorial Scope (`Must`)

| Requirement | Status | Proof in `./tic-tac-toe/` |
| --- | --- | --- |
| **FR-01 / FR-02: 3×3 Grid & Initial Empty State** | ✅ Done | 9 `<Square />` buttons (`0..8`) in [`Board`](./tic-tac-toe/src/App.jsx#L50-L66); `[Array(9).fill(null)]`, `currentMove = 0`, `xIsNext = true` in [`Game`](./tic-tac-toe/src/App.jsx#L94-L96) |
| **FR-03 / FR-04: Alternating `X` / `O` Turns** | ✅ Done | `handleClick` writes `"X"`/`"O"` by `xIsNext`; `handlePlay` flips `setXIsNext(!xIsNext)` and `jumpTo` syncs `move % 2 === 0` |
| **FR-05 / FR-08: Guard Occupied Cells & Post-Win Lock** | ✅ Done | Early-return guard `if (squares[i] || calculateWinner(squares)) return` at [`src/App.jsx#L33-L35`](./tic-tac-toe/src/App.jsx#L33-L35) |
| **FR-07: 8-Line Win Detection** | ✅ Done | Pure [`calculateWinner`](./tic-tac-toe/src/App.jsx#L73-L91) checks all 8 winning lines |
| **FR-09: Game Status Banner** | 🟡 Partial | Displays `Winner: X/O` and `Next player: X/O` ([`src/App.jsx#L26-L30`](./tic-tac-toe/src/App.jsx#L26-L30)); draw text deferred to FR-10 |
| **FR-12 / FR-13 / FR-14: Immutable Time-Travel History** | ✅ Done | `squares.slice()` snapshots rendered via `history.map()` with `key={move}` and clickable `jumpTo(move)` buttons |
| **FR-15: Timeline Branching on Past Moves** | ✅ Done | `const nextHistory = [...history.slice(0, currentMove + 1), nextSquares]` at [`src/App.jsx#L102`](./tic-tac-toe/src/App.jsx#L102) |

### Phase 2 — Official Tutorial Enhancements (`Should` — Planned Next Challenge)

| Requirement | Status | Target Enhancement in [`REQUIREMENTS.md`](./REQUIREMENTS.md) |
| --- | --- | --- |
| **FR-06: Dynamic Nested-Loop Grid** | ⏳ Planned | Generate the 3×3 grid with two nested loops instead of 9 manual `<Square />` lines |
| **FR-10 / FR-11: Draw Detection & Winning Line Highlight** | ⏳ Planned | Show draw message on full board with no winner and highlight the 3 winning squares |
| **FR-16 / FR-17 / FR-18: Active Move Text, `(row, col)` & Sort Toggle** | ⏳ Planned | Render current move as plain text, append `(row, col)` coordinates, and add asc/desc sort toggle |
| **NFR-02 / NFR-04: Derive `xIsNext` & Accessibility Polish** | ⏳ Planned | Replace `xIsNext` state with `const xIsNext = currentMove % 2 === 0` and add `aria-label` / `aria-live` |

---

> [!NOTE]
> **Build provenance:** **Learn with Sumit — Reactive Accelerator, Project 1** | Audited `2026-12-07` against [`./tic-tac-toe/`](./tic-tac-toe) and [`./REQUIREMENTS.md`](./REQUIREMENTS.md) | Checks: static codebase inspection + PowerShell 5.1 link, Mermaid, and lockfile version audit.
