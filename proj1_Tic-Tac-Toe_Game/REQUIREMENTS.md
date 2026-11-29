# Software Requirement Analysis — React Tic-Tac-Toe Game

- **Project Name:** Tic-Tac-Toe Game (`proj1 Tic-Tac-Toe Game`)
- **Reference Specification:** [React Official Tutorial: Tic-Tac-Toe](https://react.dev/learn/tutorial-tic-tac-toe)
- **Document Version:** 1.0
- **Status:** Ready for Implementation

---

## 1. Project Overview & Objectives

### 1.1 Purpose
Build an interactive, client-side **Tic-Tac-Toe** web application in React that implements the complete gameplay, state management, and time-travel history defined in the official React tutorial, along with all five official enhancement challenges.

### 1.2 Target Audience
- **End Users:** Two local players taking turns on the same device (hot-seat / pass-and-play) who want to play Tic-Tac-Toe and inspect or replay past moves.
- **Developers / Learners:** Engineers implementing clean React state architecture (lifting state up, immutability, derived state, unidirectional data flow).

### 1.3 Scope Definition

| Scope Tier | Included Features |
| --- | --- |
| **Phase 1 — Core Tutorial Scope (`Must`)** | 3×3 interactive board, alternating `X`/`O` turns (`X` starts), real-time game status banner, 8-line win detection, immutable state snapshots, move history ("Time Travel"), and timeline branching on historical replay. |
| **Phase 2 — Official Tutorial Enhancements (`Should`)** | Plain-text indicator for the active move, dynamic nested-loop board rendering, ascending/descending move sort toggle, winning-line square highlighting, draw/tie detection, and `(row, col)` move coordinates in history. |
| **Out of Scope** | Online/networked multiplayer, AI/computer opponent, user authentication, backend persistence (`localStorage`/database), leaderboard/scorekeeping across rounds, variable board sizes (e.g., 4×4 or N×N), sound effects, and themes. |

---

## 2. Functional Requirements (FR)

Requirements are prioritized using **MoSCoW** (`Must` = Phase 1 Core, `Should` = Phase 2 Official Enhancements, `Could` = Optional polish that does not break tutorial spec).

### 2.1 Board Gameplay

| ID | Requirement | Description | Priority |
| --- | --- | --- | --- |
| **FR-01** | Render 3×3 Grid | The system shall display a 3×3 grid of 9 clickable squares representing indices `0` through `8` (left-to-right, top-to-bottom). | Must |
| **FR-02** | Initial Game State | On initial load, all 9 squares shall be empty (`null`), `currentMove` shall be `0`, and player `X` shall have the first turn. | Must |
| **FR-03** | Place Player Mark | When a player clicks an empty square during an active game, the system shall place the active player's symbol (`X` or `O`) into that square. | Must |
| **FR-04** | Turn Alternation | After each valid move, the active player shall alternate strictly between `X` and `O` (`X` on even move indices `0, 2, 4, 6, 8`; `O` on odd move indices `1, 3, 5, 7`). | Must |
| **FR-05** | Prevent Overwriting Squares | Clicking an already occupied square shall have no effect on the board state, turn order, or move history. | Must |
| **FR-06** | Dynamic Grid Rendering | The `Board` component shall generate the 3 rows and 3 columns using two nested loops rather than hardcoding 9 square elements. | Should |

### 2.2 Game Rules, Win Detection & Status

| ID | Requirement | Description | Priority |
| --- | --- | --- | --- |
| **FR-07** | Evaluate Winning Condition | After every render/state change, the system shall evaluate the 8 winning lines: rows `[0,1,2]`, `[3,4,5]`, `[6,7,8]`; columns `[0,3,6]`, `[1,4,7]`, `[2,5,8]`; and diagonals `[0,4,8]`, `[2,4,6]`. A winner exists when all three squares in a line share the same non-null symbol. | Must |
| **FR-08** | Lock Board After Outcome | Once a winner is detected (or the board is full in a draw), clicking any remaining square shall be ignored unless the user jumps to an earlier move. | Must |
| **FR-09** | Display Game Status | A status region above the board shall display `"Winner: X"` or `"Winner: O"` when won, `"Result: Draw"` (or `"It's a draw!"`) when tied, or `"Next player: X"` / `"Next player: O"` while the game is in progress. | Must |
| **FR-10** | Detect Draw / Tie | When all 9 squares are non-null and no winning line exists, the system shall recognize the game as a draw and display a draw message. | Should |
| **FR-11** | Highlight Winning Squares | When a player wins, the system shall visually highlight the exact 3 squares forming the winning line. | Should |

### 2.3 Time-Travel Move History

| ID | Requirement | Description | Priority |
| --- | --- | --- | --- |
| **FR-12** | Record Move Snapshots | Every valid move shall append a new immutable board snapshot to the `history` list without mutating prior snapshots. | Must |
| **FR-13** | Render Move History List | The system shall display an ordered list of recorded moves, with move `0` labeled `"Go to game start"` and subsequent moves labeled `"Go to move #N"`. | Must |
| **FR-14** | Jump to Historical Move | Clicking any move entry in the history list shall restore the board and active turn to that move's state without immediately deleting later moves. | Must |
| **FR-15** | Branch Timeline on Past Move | Making a new move while viewing an earlier move `k` (`k < history.length - 1`) shall discard moves after `k` and append the new move as move `k + 1`. | Must |
| **FR-16** | Current Move Indicator | For the currently selected move only (`move === currentMove`), the history list shall render non-interactive text (`"You are at move #N"` or `"You are at game start"`) instead of a clickable button. | Should |
| **FR-17** | Move Coordinate Display | Each move entry for `move >= 1` shall include the 1-based coordinate `(row, col)` of the square played on that turn (e.g., `"Go to move #3 (2, 1)"`). | Should |
| **FR-18** | Sort Move History Toggle | A toggle control shall switch the move history list display order between **Ascending** (`0 → N`, default) and **Descending** (`N → 0`) without altering underlying move numbers or state indices. | Should |

---

## 3. Non-Functional Requirements (NFR)

| ID | Category | Requirement | Target / Verification Criteria |
| --- | --- | --- | --- |
| **NFR-01** | Immutability & Predictability | All board and history state updates shall use immutable copies (`slice()`, spread syntax) rather than in-place array mutations. | No direct index mutation on existing state arrays; time travel always restores exact historical states. |
| **NFR-02** | Minimal Derived State | Redundant state shall be avoided; `xIsNext`, `currentSquares`, `winnerInfo`, and `isDraw` shall be computed during render from `history` and `currentMove`. | Zero synchronization bugs between turn indicator, board, and history. |
| **NFR-03** | Performance | Board click interactions and time-travel jumps shall update the UI instantaneously with negligible latency. | UI state transition completes in < 16 ms (single frame at 60 fps). |
| **NFR-04** | Accessibility (a11y) | Every square and history action shall use semantic `<button>` elements, visible `:focus-visible` outlines, descriptive `aria-label` attributes (e.g., `"Row 1, Column 2, empty"` or `"Row 1, Column 2, X"`), and an `aria-live="polite"` status region for screen readers. | Full game playable via `Tab` + `Enter`/`Space` without a mouse; WCAG 2.1 AA color contrast (≥ 4.5:1 for text, ≥ 3:1 for focus/highlight borders). |
| **NFR-05** | Responsiveness | The layout shall render cleanly on both desktop and mobile viewports without horizontal overflow. | Side-by-side layout (board + history) on wide viewports (≥ 640 px); stacked vertical layout on narrow mobile viewports (< 640 px); minimum square tap target ≥ 44×44 px. |
| **NFR-06** | Maintainability & React Best Practices | Strict separation of concerns across `Game`, `Board`, `Square`, and pure helper `calculateWinner`; stable unique React `key` props on all dynamic lists (never relying on reversed array index when sorting). | Zero React console warnings (e.g., missing/duplicate keys); pure `calculateWinner` easily unit-testable in isolation. |

---

## 4. User Stories & Acceptance Criteria

### US-01: Playing Alternating Turns
> **As a** local player, **I want** to click empty squares on a 3×3 board to alternate `X` and `O` marks, **so that** two players can play a standard game of Tic-Tac-Toe.

- **Given** a newly loaded game where all 9 squares are empty and status shows `"Next player: X"`,
- **When** Player 1 clicks the top-left square `(1, 1)`,
- **Then** the square displays `"X"`, the status updates to `"Next player: O"`, and move `#1` is recorded in history.
- **Given** square `(1, 1)` already contains `"X"`,
- **When** Player 2 clicks `(1, 1)`,
- **Then** the square remains `"X"`, the turn remains `"O"`, and no new history entry is created.

### US-02: Detecting a Winner and Highlighting the Winning Line
> **As a** player, **I want** the game to immediately detect a three-in-a-row win, highlight those squares, and stop further moves, **so that** the outcome is unmistakable.

- **Given** `X` occupies `(1, 1)` and `(1, 2)`, and it is `X`'s turn,
- **When** `X` clicks `(1, 3)`,
- **Then** status updates to `"Winner: X"`, squares `(1, 1)`, `(1, 2)`, and `(1, 3)` receive the winning highlight style, and clicking any remaining empty square produces no change.

### US-03: Detecting a Draw
> **As a** player, **I want** to be notified when all 9 squares are filled with no winner, **so that** I know the round ended in a tie.

- **Given** 8 squares are filled with no winner and 1 empty square remains that does not complete a 3-in-a-row,
- **When** `X` clicks the final empty square on move `#9`,
- **Then** status updates to a draw message (e.g., `"Result: Draw"`) and no squares are highlighted as winners.

### US-04: Time-Traveling and Branching History
> **As a** player, **I want** to revisit any previous move and optionally play a different move from that point, **so that** I can review or explore alternate outcomes.

- **Given** a game with 5 moves recorded in history (`currentMove === 5`),
- **When** the user clicks `"Go to move #2 (row, col)"`,
- **Then** the board reverts to its state after move `#2`, status shows `"Next player: X"`, move `#2` renders as plain text `"You are at move #2 (row, col)"`, and moves `#3`–`#5` remain visible in the list.
- **When** `X` then clicks a different empty square,
- **Then** previous moves `#3`–`#5` are discarded and replaced by the new move `#3`.

### US-05: Sorting Move History
> **As a** player, **I want** to toggle the move history order between ascending and descending, **so that** I can inspect either the earliest or latest moves first.

- **Given** a game with moves `0` through `4` displayed in ascending order (`0, 1, 2, 3, 4`),
- **When** the user clicks the sort toggle button,
- **Then** the list reorders to `4, 3, 2, 1, 0`, each item retains its original move number and `(row, col)` coordinates, and the active move remains shown as plain text.

---

## 5. Component Architecture & Data Flow

State is **lifted up** to the root `Game` component so that both the `Board` and the move history panel stay synchronized from a single source of truth.

```mermaid
flowchart TD
    Game["Game (Stateful Root)<br/>State: history, currentMove, isAscending<br/>Derived: currentSquares, xIsNext, winnerInfo, isDraw"]
    Board["Board (Controlled Grid)<br/>Props: xIsNext, squares, winningLine, onPlay<br/>Renders: Status Banner + 3x3 Nested Loop"]
    Square["Square (Presentational Cell)<br/>Props: value, isWinning, onSquareClick, ariaLabel"]
    History["Move History Panel (inside Game)<br/>Controls: Sort Toggle + Move List (ol/ul)"]
    Helper["calculateWinner(squares)<br/>Pure Utility -> { winner, line } | null"]

    Game -- "xIsNext, currentSquares, winningLine, handlePlay()" --> Board
    Board -- "value, isWinning, () => handleClick(i)" --> Square
    Square -. "onSquareClick event" .-> Board
    Board -. "onPlay(nextSquares, moveIndex)" .-> Game
    Game -- "history, currentMove, isAscending, jumpTo()" --> History
    History -. "jumpTo(move) / toggleSort()" .-> Game
    Game -. "calls" .-> Helper
    Board -. "optionally reads derived winner/status or calls" .-> Helper
```

### Component Contracts

| Component / Module | Responsibility | Props / Signature |
| --- | --- | --- |
| `Game` | Owns `history`, `currentMove`, and `isAscending`; computes derived values; handles `handlePlay`, `jumpTo`, and sort toggling; renders `Board` and move history controls. | None (top-level entry component) |
| `Board` | Displays status banner; renders 3 rows × 3 columns via nested loops; guards clicks on occupied cells or finished games; passes updated `nextSquares` and `squareIndex` to `onPlay`. | `{ xIsNext, squares, onPlay }` (or also `{ winnerInfo, isDraw }` computed once in `Game`) |
| `Square` | Renders a single accessible `<button>` displaying `X`, `O`, or empty; applies winning-line highlight styling when `isWinning` is `true`. | `{ value, isWinning, onSquareClick, row, col }` |
| `calculateWinner` | Pure helper checking all 8 winning lines and returning both the winning symbol and winning indices. | `(squares: Array<'X' \| 'O' \| null>) => { winner: 'X' \| 'O', line: [number, number, number] } \| null` |

---

## 6. State & Data Model Specification

### 6.1 Source-of-Truth State (Minimal)

To support both Phase 1 (time travel) and Phase 2 (`(row, col)` coordinates + sorting), each history entry stores its board snapshot plus the index of the move that produced it:

```ts
type Player = 'X' | 'O';
type SquareValue = Player | null;

interface HistoryEntry {
  squares: SquareValue[];       // Length 9; immutable snapshot
  lastMoveIndex: number | null; // 0..8 for moves >= 1; null for move 0 (game start)
}

// State owned by <Game />
history: HistoryEntry[];  // Initial: [{ squares: Array(9).fill(null), lastMoveIndex: null }]
currentMove: number;      // Initial: 0 (range: 0 .. history.length - 1)
isAscending: boolean;     // Initial: true
```

### 6.2 Derived Values (Computed During Render — Not Stored in State)

| Derived Value | Derivation Formula | Purpose |
| --- | --- | --- |
| `xIsNext` | `currentMove % 2 === 0` | Determines whose turn it is without storing a separate boolean that could drift out of sync during time travel. |
| `currentEntry` | `history[currentMove]` | Retrieves the active board snapshot. |
| `currentSquares` | `currentEntry.squares` | 9-element array passed to `Board`. |
| `winnerInfo` | `calculateWinner(currentSquares)` | Returns `{ winner, line }` or `null`. |
| `isDraw` | `!winnerInfo && currentSquares.every((sq) => sq !== null)` | True only when all 9 cells are filled and no winner exists. |
| `moveCoords(index)` | `row = Math.floor(index / 3) + 1`, `col = (index % 3) + 1` | Converts `0..8` square index into 1-based `(row, col)` coordinates (`(1, 1)` to `(3, 3)`). |

### 6.3 Immutability Rationale
1. **Time Travel Integrity:** Mutating `currentSquares[i] = 'X'` directly would corrupt earlier snapshots stored in `history`. Copying with `squares.slice()` preserves every past state intact.
2. **Predictable React Rendering:** Creating a new array reference guarantees React detects state changes reliably and enables future memoization (`React.memo`) without stale references.
3. **Clean Branching:** `history.slice(0, currentMove + 1)` creates a fresh history array up to the selected move before appending the next entry.

---

## 7. Business Rules & Edge Cases

| ID | Edge Case / Rule | Expected System Behavior |
| --- | --- | --- |
| **EC-01** | Clicking an occupied square | Ignored immediately (`if (squares[i]) return`). Turn, history length, and `currentMove` do not change. |
| **EC-02** | Clicking an empty square after a win | Ignored immediately (`if (winnerInfo) return`). Board remains locked at the winning state. |
| **EC-03** | Winning on the 9th (final) move | **Win takes precedence over draw.** Because `winnerInfo` is evaluated before `isDraw`, a 3-in-a-row completed on move `#9` displays `"Winner: X"` and highlights the winning line—never `"Draw"`. |
| **EC-04** | Double-win (two lines completed simultaneously on one move) | E.g., `X` completes a row and a diagonal on the same move. `calculateWinner` either returns the first matched line or collects all matched winning indices into a deduplicated set (recommended: deduplicate all winning indices if multiple lines match, so all winning squares highlight consistently). |
| **EC-05** | Jumping back to move `k`, then playing a new move | History entries `k + 1` through `end` are discarded via `history.slice(0, currentMove + 1)`. The new move becomes index `k + 1`, and `currentMove` updates to `k + 1`. |
| **EC-06** | Jumping back to move `k` after a game was won/drawn | Because `winnerInfo` and `isDraw` are derived from `currentSquares`, jumping back to an unfinished state automatically unlocks the board, clears winning highlights, and restores `"Next player: ..."` status. |
| **EC-07** | Jumping to move `0` ("Go to game start") | Board renders 9 empty squares, `xIsNext` is `true`, and if the user makes a new move from move `0`, the entire prior game history is replaced by the new move `#1`. |
| **EC-08** | Toggling sort order (Ascending ↔ Descending) | Only the visual order of the history items reverses (e.g., rendering a reversed copy `[...moves].reverse()`). Each item keeps its canonical `key={move}` and original move number (`#1`, `#2`, etc.)—never renumbering moves backwards. |
| **EC-09** | Current move text at move `0` | At move `0`, display `"You are at game start"` (or `"You are at move #0"`) without a coordinate suffix `(row, col)` since no square has been played yet. |
| **EC-10** | Clicking the active move in history | Prevented by design (FR-16): the current move renders as non-clickable text rather than a button. |

---

## 8. UI / UX Wireframe & Visual States

### 8.1 Layout Wireframe (Desktop ≥ 640 px)

```text
+-------------------------------------------------------------------+
|  Tic-Tac-Toe                                                      |
+-------------------------------------------------------------------+
|  Status: Next player: O                 |  Move History           |
|                                         |  [ Sort: Ascending v ]  |
|  +---------+---------+---------+        |                         |
|  |         |         |         |        |  1. [Go to game start]  |
|  |    X    |         |    O    |        |  2. [Go to move #1 (1,1)]
|  |         |         |         |        |  3. [Go to move #2 (1,3)]
|  +---------+---------+---------+        |  4.  You are at move #3 |
|  |         |         |         |        |      (2, 2)             |
|  |         |    X    |         |        |                         |
|  |         |         |         |        |                         |
|  +---------+---------+---------+        |                         |
|  |         |         |         |        |                         |
|  |         |         |         |        |                         |
|  |         |         |         |        |                         |
|  +---------+---------+---------+        |                         |
+-------------------------------------------------------------------+
```

*On narrow mobile screens (`< 640 px`), the Move History panel stacks vertically below the Board.*

### 8.2 Visual States Specification

| Element | State | Visual & Interaction Treatment |
| --- | --- | --- |
| **Square** | Empty (Default) | Neutral background, crisp 1–2 px border, pointer cursor when game is active. |
| **Square** | Hover (Empty & Active) | Subtle background tint indicating clickability. |
| **Square** | Focus (Keyboard) | High-contrast `:focus-visible` ring (non-clipped inside grid). |
| **Square** | Occupied (`X` / `O`) | Bold centered mark (`X` or `O`), default cursor (no hover affordance since immutable). |
| **Square** | Winning Line | Distinct high-contrast highlight fill/border across all winning squares. |
| **Square** | Game Over (Non-winning) | Default cursor; clicks ignored. |
| **Status Banner** | In Progress / Win / Draw | Live status text (`aria-live="polite"`); emphasized styling on win or draw. |
| **History Item** | Past / Future Move | Clickable button showing `"Go to game start"` or `"Go to move #N (row, col)"`. |
| **History Item** | Current Move (`move === currentMove`) | Bold or highlighted plain text (`"You are at game start"` / `"You are at move #N (row, col)"`), no button chrome. |
| **Sort Button** | Ascending / Descending | Clear label reflecting current order or toggle action (e.g., `"Sort: Ascending"` / `"Sort: Descending"`), with `aria-pressed` or explicit state text. |

---

## 9. Traceability & Test Scenarios

| Test ID | Covers | Scenario | Input / Action | Expected Result |
| --- | --- | --- | --- | --- |
| **TC-01** | FR-01, FR-02, FR-06 | Initial render | Load application | 9 empty square buttons in 3×3 grid; status `"Next player: X"`; history has 1 item (`"You are at game start"`). |
| **TC-02** | FR-03, FR-04, FR-12 | Alternating turns | Click `(1,1)`, then click `(2,2)` | `(1,1)` shows `X`, `(2,2)` shows `O`, status shows `"Next player: X"`, history has 3 entries (`0, 1, 2`). |
| **TC-03** | FR-05, EC-01 | Click occupied square | Click `(1,1)` when it already has `X` | No change to board, status, or history length. |
| **TC-04** | FR-07, FR-08, FR-09, FR-11 | Horizontal / Vertical / Diagonal win | Play `X:(1,1)`, `O:(2,1)`, `X:(1,2)`, `O:(2,2)`, `X:(1,3)` | Status shows `"Winner: X"`; squares `(1,1)`, `(1,2)`, `(1,3)` have winning highlight; subsequent click on `(3,3)` does nothing. |
| **TC-05** | FR-09, FR-10 | Full board draw | Play 9 non-winning moves: `X:(1,1)`, `O:(1,2)`, `X:(1,3)`, `O:(2,2)`, `X:(2,1)`, `O:(3,1)`, `X:(2,3)`, `O:(3,3)`, `X:(3,2)` | All 9 squares filled; status displays draw message; zero squares highlighted. |
| **TC-06** | EC-03 | Win on move #9 | Fill 8 squares with no winner, then play 9th square completing a line for `X` | Status displays `"Winner: X"` (not draw) and highlights the 3 winning squares. |
| **TC-07** | FR-13, FR-14, FR-16, FR-17 | Time-travel & active indicator | After 4 moves, click `"Go to move #2 (row, col)"` | Board shows move `#2` state; status shows `"Next player: X"`; move `#2` renders as plain text; moves `#3` and `#4` remain buttons; all moves `>= 1` display accurate 1-based `(row, col)`. |
| **TC-08** | FR-15, EC-05 | Branching history | From move `#2` (with `#3` and `#4` existing), click a new empty square | History length becomes `4` (`0, 1, 2, new #3`); old `#3` and `#4` are removed. |
| **TC-09** | EC-06 | Rewind from finished game | After a win, click `"Go to move #3"` | Winning highlight clears, board unlocks, status reverts to `"Next player: O"`, and gameplay can continue. |
| **TC-10** | FR-18, EC-08 | Sort toggle preservation | With 4 moves (`0..4`), click Sort Toggle twice | First click lists `4, 3, 2, 1, 0` with original move numbers and coordinates intact; second click restores `0, 1, 2, 3, 4`. |
| **TC-11** | NFR-04 | Keyboard accessibility | Navigate grid and history with `Tab` and activate with `Enter`/`Space` | Focus ring is clearly visible; moves and time-travel jumps execute identically to mouse clicks. |
| **TC-12** | NFR-05 | Responsive layout | Resize viewport to 375 px width and 1280 px width | Stacked layout on mobile with no horizontal scroll; side-by-side layout on desktop; squares remain tappable (≥ 44×44 px). |
