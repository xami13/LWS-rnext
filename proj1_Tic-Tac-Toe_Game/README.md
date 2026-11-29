# Tic-Tac-Toe in React — The Visual 5-Year-Old's Engineering Guide

Welcome! Imagine we are building a **magical LEGO Tic-Tac-Toe toy** that also has a **real Time Machine** built into it.

This guide explains everything inside [`tic-tac-toe/`](./tic-tac-toe) using:

- **Professional Software Design** (real architecture, exact engineering terminology)
- **ELI5 Simplicity** (explained clearly enough for a 5-year-old)
- **The 80/20 Principle** (focus on the 20% of ideas that power 80% of React)
- **The Feynman Technique** (simple analogy → exact technical term → diagram → common traps → say it back)

By the end, you will be able to open a completely blank `App.jsx` file and **rebuild the entire game from scratch by yourself**.

---

## 1. The 80/20 Cheat Sheet (The 5 Ideas That Power Everything)

You do **not** need to memorize 100 React rules to build this app. Just **5 core ideas** (the vital 20%) explain 80%+ of `tic-tac-toe`:

```mermaid
flowchart TD
    Root["React Tic-Tac-Toe App"]
    C1["1. Components - Reusable LEGO bricks"]
    C2["2. Props - Sticky notes passed DOWN"]
    C3["3. State - The brain's memory via useState"]
    C4["4. Immutability - Photocopy before drawing"]
    C5["5. Lifting State Up - One Boss Brain controls all"]

    Root --> C1
    Root --> C2
    Root --> C3
    Root --> C4
    Root --> C5
    C5 -->|"holds"| C3
    C3 -->|"updates safely using"| C4
    C5 -->|"sends data via"| C2
    C2 -->|"configures"| C1
```

| # | 5-Year-Old Idea | Technically Correct Term | Where It Lives in Our App |
| --- | --- | --- | --- |
| 1 | Reusable LEGO bricks | **Functional Components** | `Square`, `Board`, `Game` |
| 2 | Sticky notes handed from parent to child | **Props (Properties)** | `{ value, onSquareClick }`, `{ xIsNext, squares, onPlay }` |
| 3 | The app's active memory | **State (`useState` Hook)** | `history`, `xIsNext`, `currentMove` inside `Game` |
| 4 | Take a photocopy before drawing an X | **Immutability & Shallow Copy** | `squares.slice()` and `[...history.slice(...), nextSquares]` |
| 5 | Put all memory in one parent boss | **Lifting State Up & Unidirectional Data Flow** | `Game` owns state, sends data down to `Board` and `Square` |

---

## 2. What Happened Inside `tic-tac-toe/`? (Bootstrapping Pipeline)

Before a single `X` or `O` appears on your screen, 5 files work together like a relay race. Here is the exact journey from **opening `localhost:5173`** to **seeing your Tic-Tac-Toe game**:

```mermaid
flowchart LR
    Browser["Browser loads localhost:5173"]
    HTML["index.html - Empty stage with div id='root'"]
    Vite["Vite Dev Server - Fast bundler & HMR"]
    Main["src/main.jsx - Mounts React via createRoot"]
    CSS["src/index.css - @tailwind base/components/utilities"]
    PostCSS["postcss.config.js + tailwind.config.js"]
    App["src/App.jsx - Exports Game component"]
    Screen["Live Tic-Tac-Toe UI on Screen"]

    Browser --> HTML
    HTML -->|"loads /src/main.jsx"| Vite
    Vite --> Main
    Main -->|"imports styles"| CSS
    CSS -->|"compiled by"| PostCSS
    Main -->|"renders App inside StrictMode"| App
    PostCSS --> Screen
    App --> Screen
```

### The 80/20 File Map (Only the Files You Really Need to Know)

| File | 5-Year-Old Role | Technically Correct Role |
| --- | --- | --- |
| `index.html` | An empty picture frame | **HTML Entry Point** containing `<div id="root"></div>` and `<script type="module" src="/src/main.jsx">` |
| `src/main.jsx` | The glue that sticks our app into the frame | **React Root Mount** calling `createRoot(document.getElementById('root')).render(...)` wrapped in `<StrictMode>` |
| `src/index.css` | The crayon box | **Tailwind CSS v3 Directives** (`@tailwind base`, `@tailwind components`, `@tailwind utilities`) |
| `tailwind.config.js` | Tells the crayon box which files to scan | **Tailwind Content Scanner** (`content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]`) |
| `postcss.config.js` | The translator turning Tailwind classes into browser CSS | **PostCSS Plugin Pipeline** running `tailwindcss` and `autoprefixer` |
| `vite.config.js` | The super-fast engine refreshing your browser live | **Vite Build & Dev Config** using `@vitejs/plugin-react` |
| `src/App.jsx` | **THE ENTIRE GAME!** | **Application Module** defining `Square`, `Board`, `calculateWinner`, and default export `Game` |

---

## 3. How the Whole Game Works (Visual Architecture)

### 3.1 Component Hierarchy & Unidirectional Data Flow

In React, **data flows DOWN** (parent → child via **props**) and **events travel UP** (child → parent via **callback functions**). Think of it as **sticky notes going down** and **walkie-talkies calling up**.

```mermaid
flowchart TD
    Game["Game - Boss Brain (Owns history, xIsNext, currentMove)"]
    Board["Board - 3x3 Grid & Status Banner"]
    History["Move History - Ordered List (ol)"]

    S0["Square 0"]
    S1["Square 1"]
    S2["Square 2"]
    S3["Square 3 ... Square 8"]

    Game -->|"Props DOWN: xIsNext, currentSquares, onPlay"| Board
    Game -->|"Maps history into keyed list buttons"| History

    Board -->|"Props DOWN: value, onSquareClick"| S0
    Board -->|"Props DOWN: value, onSquareClick"| S1
    Board -->|"Props DOWN: value, onSquareClick"| S2
    Board -->|"Props DOWN: value, onSquareClick"| S3

    S0 -.->|"Walkie-talkie UP: onSquareClick()"| Board
    Board -.->|"Walkie-talkie UP: onPlay(nextSquares)"| Game
    History -.->|"Walkie-talkie UP: jumpTo(move)"| Game
```

### 3.2 What Happens in 1 Millisecond When You Click a Square?

Follow the exact **event-to-re-render round-trip** when a player clicks square `#4` (the center box):

```mermaid
sequenceDiagram
    actor Player
    participant Square as Square (Child)
    participant Board as Board (Middle)
    participant Referee as calculateWinner (Pure Fn)
    participant Game as Game (Boss Brain)
    participant React as React Reconciliation Engine

    Player->>Square: Clicks button
    Square->>Board: Calls onSquareClick() -> handleClick(4)
    Board->>Referee: Checks calculateWinner(squares)
    Referee-->>Board: Returns null (no winner yet)
    Board->>Board: Copies squares via squares.slice()
    Board->>Board: Sets nextSquares[4] = "X" (or "O")
    Board->>Game: Calls onPlay(nextSquares)
    Game->>Game: Slices history up to currentMove + 1 and appends nextSquares
    Game->>React: Calls setHistory, setCurrentMove, setXIsNext
    React->>Game: Re-renders Game with new state
    Game->>Board: Passes updated currentSquares & flipped xIsNext
    Board->>Square: Passes updated value="X"
    Square-->>Player: Screen now shows "X" in the center!
```

### 3.3 Inside `handleClick(i)`: The Decision Tree

Before drawing an `X` or `O`, `Board` acts like a polite bouncer at a doorway:

```mermaid
flowchart TD
    Start["Player clicks Square i"]
    Check1{"Is squares[i] already filled?"}
    Check2{"Did calculateWinner(squares) already find a winner?"}
    Stop["STOP - return early (ignore click)"]
    Copy["Make shallow copy: const nextSquares = squares.slice()"]
    Turn{"Is xIsNext true?"}
    SetX["nextSquares[i] = 'X'"]
    SetO["nextSquares[i] = 'O'"]
    Send["Call onPlay(nextSquares) to notify Game"]

    Start --> Check1
    Check1 -->|"Yes"| Stop
    Check1 -->|"No"| Check2
    Check2 -->|"Yes"| Stop
    Check2 -->|"No"| Copy
    Copy --> Turn
    Turn -->|"Yes"| SetX
    Turn -->|"No"| SetO
    SetX --> Send
    SetO --> Send
```

### 3.4 Inside `calculateWinner(squares)`: The Referee

Our 3×3 board is really a **1-dimensional JavaScript array** with index numbers `0` through `8`:

```text
 0 | 1 | 2
---+---+---
 3 | 4 | 5
---+---+---
 6 | 7 | 8
```

There are **only 8 possible ways to win** (3 horizontal rows, 3 vertical columns, 2 diagonals). `calculateWinner` is a **pure function** (same input always gives the same output, zero side effects) that checks those 8 triples one by one:

```mermaid
flowchart TD
    Input["Input: squares array (length 9)"]
    Lines["8 Winning Lines: [0,1,2], [3,4,5], [6,7,8], [0,3,6], [1,4,7], [2,5,8], [0,4,8], [2,4,6]"]
    Loop["Loop i from 0 to 7: Destructure const [a, b, c] = lines[i]"]
    Test{"Is squares[a] non-null AND squares[a] === squares[b] AND squares[a] === squares[c]?"}
    Win["Return squares[a] ('X' or 'O')"]
    Next{"More lines left?"}
    None["Return null (no winner yet)"]

    Input --> Lines
    Lines --> Loop
    Loop --> Test
    Test -->|"Yes!"| Win
    Test -->|"No"| Next
    Next -->|"Yes"| Loop
    Next -->|"No"| None
```

### 3.5 The Time-Travel Photo Album (`history`, `currentMove`, and Branching)

Why is `history` an **array of arrays** (`[ [null,...], ['X',...], ['X','O',...] ]`)?
Imagine a **photo album** where every move takes a brand-new polaroid photo of the entire board and adds a new page!

- `history` = the **photo album** (every past board snapshot)
- `currentMove` = your **bookmark** (which page you are looking at right now)
- `currentSquares = history[currentMove]` = the **photo on the bookmarked page** (**derived value**)

```mermaid
flowchart LR
    P0["Page 0: Empty Board"]
    P1["Page 1: X at 0"]
    P2["Page 2: O at 4"]
    P3["Page 3: X at 3 (Old Future)"]

    BM["currentMove = 1 (Bookmark jumps back to Page 1)"]
    Slice["history.slice(0, currentMove + 1) keeps Page 0 and Page 1"]
    NewP2["New Page 2: O at 8 (New Timeline!)"]

    P0 --> P1 --> P2 --> P3
    BM -.->|"jumpTo(1)"| P1
    P1 -->|"Player clicks square 8"| Slice
    Slice --> NewP2
```

When you jump back to Page 1 (`jumpTo(1)`) and play a different move:

1. `history.slice(0, currentMove + 1)` keeps only Pages `0..1` and throws away the old Pages `2..3`.
2. `[...keptPages, nextSquares]` tapes the brand-new photo onto the end as the new Page 2!
3. `setCurrentMove(nextHistory.length - 1)` moves your bookmark to the new last page.

### 3.6 Full Game Lifecycle (State Machine)

```mermaid
stateDiagram-v2
    [*] --> GameStart: App mounts (currentMove = 0, xIsNext = true)
    GameStart --> TurnO: X clicks empty square
    TurnO --> TurnX: O clicks empty square
    TurnX --> TurnO: X clicks empty square
    TurnX --> WinnerDeclared: X completes a winning line
    TurnO --> WinnerDeclared: O completes a winning line

    TurnX --> TimeTravel: Click any history button
    TurnO --> TimeTravel: Click any history button
    WinnerDeclared --> TimeTravel: Click earlier history button

    TimeTravel --> TurnX: jumpTo(even move) -> xIsNext = true
    TimeTravel --> TurnO: jumpTo(odd move) -> xIsNext = false
    TimeTravel --> GameStart: jumpTo(0)
```

---

## 4. The Feynman Corner: 5 Concepts You Must Truly Own

### Concept 1: Props & Object Destructuring

- **5-Year-Old Version:** When Mom hands you a lunchbox with two stickers inside (`value` and `onSquareClick`), you have to **open the box** `{ value, onSquareClick }` to grab what's inside.
- **Technical Term:** **Props (Properties)** are passed to a React component as a **single JavaScript object** (the first parameter). We use **ES6 Object Destructuring** (`function Square({ value, onSquareClick })`) to unpack its keys.
- **Watch Out!** Writing `function Square(value, onSquareClick)` *without* `{ }` makes `value` equal to the entire `{ value, onSquareClick }` object, crashing React with: `Objects are not valid as a React child`.
- **Say It Back:** *"A React component always gets ONE `props` box, so I always put `{ }` around my prop names to unpack it."*

### Concept 2: Lifting State Up & Minimal Derived State

- **5-Year-Old Version:** If 9 kids each keep their own secret score, nobody knows who won. Instead, one Coach (`Game`) holds the clipboard, and everyone asks the Coach what to show.
- **Technical Term:** **Lifting State Up** moves shared **state** (`history`, `currentMove`, `xIsNext`) to the closest common ancestor (`Game`). Values computable from state—like `currentSquares = history[currentMove]` and `winner = calculateWinner(squares)`—are **Derived Values**, not extra `useState` calls.
- **Watch Out!** `history` must start as `[Array(9).fill(null)]` (an array containing one 9-cell board), **not** `Array(9).fill(null)`. Missing the outer `[ ]` makes `history[0]` equal to `null` instead of an array!
- **Say It Back:** *"Shared memory lives in the highest parent (`Game`) so the board and history list never disagree."*

### Concept 3: Immutability & Shallow Copy (`squares.slice()`)

- **5-Year-Old Version:** Never draw directly on yesterday's photograph—make a photocopy first, draw on the copy, and put the copy on the next page.
- **Technical Term:** **Immutability** means never mutating existing React state in place (never do `squares[i] = "X"`). Calling `squares.slice()` creates a **shallow copy** with a new array reference, which lets React detect changes reliably and preserves past snapshots for Time Travel.
- **Watch Out!** Direct mutation (`squares[i] = "X"`) silently corrupts old pages inside `history` and can prevent React from re-rendering.
- **Say It Back:** *"Always copy arrays with `.slice()` or `[...arr]` before changing them so React re-renders and past history stays untouched."*

### Concept 4: Event Callbacks & Closures (`() => handleClick(0)`)

- **5-Year-Old Version:** Telling a dog *"sit when I whistle"* is different from shouting *"SIT RIGHT NOW!"* The arrow `() =>` means *"wait until clicked."*
- **Technical Term:** Passing `onSquareClick={() => handleClick(0)}` passes a **callback function (closure)** that captures index `0` and waits for a click event.
- **Watch Out!** Writing `onSquareClick={handleClick(0)}` invokes `handleClick(0)` **immediately during render**, triggering an infinite re-render loop! Same for `onClick={() => jumpTo(move)}` in the history list—forgetting `onClick` makes the button do nothing, and forgetting `() =>` runs it during render.
- **Say It Back:** *"Whenever my click handler needs an argument like `0` or `move`, wrap it in `() => myFunc(arg)` so it waits for the click."*

### Concept 5: List Rendering, Reconciliation & the `key` Prop

- **5-Year-Old Version:** Every history button wears a unique name tag (`key={move}`) so React knows who is who when the list grows or shrinks.
- **Technical Term:** `history.map((squares, move) => ...)` transforms state data into an array of React elements. React's **Reconciliation** algorithm uses the **`key` prop** (`<li key={move}>`) to track item identity across renders.
- **Watch Out!** Remember to close `.map((squares, move) => { ... });` with **both `}` and `)`**, and use `$` (not `&`) inside template literals: `` `Go to the move #${move}` ``.
- **Say It Back:** *"When rendering a list with `.map()`, give every top-level `<li>` a unique `key`."*

---

## 5. Recreate `src/App.jsx` From Scratch — The 5-Year-Old LEGO Blueprint

Imagine `src/App.jsx` is completely empty. Let's snap it together in **6 tiny LEGO stages**—one piece at a time!

```mermaid
flowchart TD
    S1["Stage 1: Build 1 LEGO Brick - Square()"]
    S2["Stage 2: Snap 9 Bricks into 3x3 Grid - Board() JSX"]
    S3["Stage 3: Teach Board to Handle Clicks - handleClick(i) + status"]
    S4["Stage 4: Build the Referee - calculateWinner(squares)"]
    S5["Stage 5: Build the Boss Brain - Game() + history + handlePlay()"]
    S6["Stage 6: Build the Time Machine - jumpTo(move) + history.map()"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

---

### Stage 1: Import `useState` & Build One LEGO Brick (`Square`)

**What we are building:** A single square button that displays whatever `value` (`"X"`, `"O"`, or `null`) it is handed, and calls `onSquareClick` when tapped.

```jsx
import { useState } from "react";

function Square({ value, onSquareClick }) {
  return (
    <button
      onClick={onSquareClick}
      className="bg-white border border-gray-400 h-12 w-12 m-1 leading-9 text-lg"
    >
      {value}
    </button>
  );
}
```

**Why every line exists:**

- `import { useState } from "react";` — brings in React's **state Hook** (we will use it in Stage 5).
- `{ value, onSquareClick }` — **destructuring** the two props from the parent (`Board`).
- `onClick={onSquareClick}` — tells the browser button: *"when clicked, press our walkie-talkie button!"*
- Tailwind classes:
  - `bg-white border border-gray-400` → white square with a visible gray border
  - `h-12 w-12 m-1` → `48px × 48px` square (`12 × 4px`) with `4px` margin
  - `leading-9 text-lg` → `36px` line height (`9 × 4px`) and larger text so `X`/`O` sits neatly centered

---

### Stage 2: Build the 3×3 Grid Layout (`Board` JSX)

**What we are building:** A `Board` component that receives `{ xIsNext, squares, onPlay }` and draws 3 rows of 3 `<Square />` bricks.

```jsx
function Board({ xIsNext, squares, onPlay }) {
  // Stage 3 logic will go right here!

  return (
    <>
      <div>{status}</div>

      <div className="flex">
        <Square value={squares[0]} onSquareClick={() => handleClick(0)} />
        <Square value={squares[1]} onSquareClick={() => handleClick(1)} />
        <Square value={squares[2]} onSquareClick={() => handleClick(2)} />
      </div>

      <div className="flex">
        <Square value={squares[3]} onSquareClick={() => handleClick(3)} />
        <Square value={squares[4]} onSquareClick={() => handleClick(4)} />
        <Square value={squares[5]} onSquareClick={() => handleClick(5)} />
      </div>

      <div className="flex">
        <Square value={squares[6]} onSquareClick={() => handleClick(6)} />
        <Square value={squares[7]} onSquareClick={() => handleClick(7)} />
        <Square value={squares[8]} onSquareClick={() => handleClick(8)} />
      </div>
    </>
  );
}
```

**Why every line exists:**

- `<> ... </>` — a **JSX Fragment** that groups sibling elements without adding an extra `<div>` to the DOM.
- `<div className="flex">` — Flexbox lays 3 `<Square />` bricks side by side in one horizontal row.
- `value={squares[0]}` — reads slot `0` from the 9-slot `squares` array.
- `onSquareClick={() => handleClick(0)}` — arrow function **closure** that waits until Square `0` is clicked before calling `handleClick(0)`.

---

### Stage 3: Add `status` Banner & `handleClick(i)` Inside `Board`

**What we are building:** Put this right above `return (` inside `Board`:

```jsx
  const winner = calculateWinner(squares);
  let status;

  if (winner) {
    status = `Winner: ${winner}`;
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  function handleClick(i) {
    if (squares[i] || calculateWinner(squares)) {
      return;
    }
    const nextSquares = squares.slice();
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    onPlay(nextSquares);
  }
```

**Why every line exists:**

- `const winner = calculateWinner(squares);` — asks our Referee if anyone won yet (**derived value**).
- `if (squares[i] || calculateWinner(squares)) return;` — **guard clause**: ignore clicks on already-taken squares or after someone has won.
- `const nextSquares = squares.slice();` — **immutable shallow copy** of the board array.
- `nextSquares[i] = "X"` / `"O"` — writes the active player's mark onto the *copy*.
- `onPlay(nextSquares);` — hands the finished photocopy up to `Game` (watch the capital **`P`** in `onPlay`!).

---

### Stage 4: Build the Referee (`calculateWinner`)

**What we are building:** A standalone **pure function** outside all components that checks the 8 possible 3-in-a-row combinations:

```jsx
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Main diagonal
    [2, 4, 6], // Anti-diagonal
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

**Why `squares[a] &&` is required at the start:**

- If three empty squares are all `null`, then `null === null && null === null` would be `true`!
- Checking `squares[a] && ...` first guarantees slot `a` is truthy (`"X"` or `"O"`, never `null`) before comparing it to `b` and `c`.

---

### Stage 5: Build the Boss Brain (`Game` + State + `handlePlay`)

**What we are building:** The root `export default function Game()` component that holds our 3 pieces of **state** and manages new moves + timeline branching:

```jsx
export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [xIsNext, setXIsNext] = useState(true);
  const [currentMove, setCurrentMove] = useState(0);

  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    setXIsNext(!xIsNext);
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  // Stage 6 (jumpTo, moves, and return JSX) goes right here!
}
```

**Why every line exists:**

- `useState([Array(9).fill(null)])` — starts the photo album with **Page 0** containing 9 `null`s. Notice the **outer `[ ]`**!
- `currentMove` — tracks which page of `history` is currently open (starts at `0`).
- `const currentSquares = history[currentMove];` — grabs the board snapshot for that page.
- `history.slice(0, currentMove + 1)` — if you time-traveled backwards, this cleanly trims off the abandoned future before appending `nextSquares` (remember `.slice(start, end)` stops *before* `end`, so `+ 1` includes `currentMove`).
- `setCurrentMove(nextHistory.length - 1)` — moves the bookmark to the newly added last page.

---

### Stage 6: Add the Time Machine & Layout Styling (`jumpTo` + `history.map` + JSX)

**What we are building:** Finish `Game` by adding `jumpTo(move)`, turning every page in `history` into a styled clickable button, and placing `<Board />` side by side with `<ol>{moves}</ol>`:

```jsx
  function jumpTo(move) {
    setCurrentMove(move);
    setXIsNext(move % 2 === 0);
  }

  const moves = history.map((squares, move) => {
    let description;
    if (move > 0) {
      description = `Go to the move #${move}`;
    } else {
      description = `Go to start the game`;
    }
    return (
      <li
        key={move}
        className="bg-gray-700 text-white mb-1 p-1 rounded-sm"
      >
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="flex justify-center p-4">
      <div className="mr-16">
        <Board
          xIsNext={xIsNext}
          squares={currentSquares}
          onPlay={handlePlay}
        />
      </div>

      <div>
        <ol className="border border-gray-400 p-1 text-lg">
          {moves}
        </ol>
      </div>
    </div>
  );
```

```mermaid
flowchart LR
    Outer["Outer Container: flex justify-center p-4 (Centered Row + 16px Padding)"]
    Left["Left Wrapper: mr-16 (64px Right Margin)"]
    Right["Right Panel: ol border border-gray-400 p-1 text-lg"]
    Item["Each li: bg-gray-700 text-white mb-1 p-1 rounded-sm"]

    Outer --> Left
    Outer --> Right
    Right --> Item
```

**Why every line exists:**

- `move % 2 === 0` — **modulo operator**: Move `0, 2, 4, 6, 8` (even) are always `X`'s turn (`true`); Move `1, 3, 5, 7` (odd) are always `O`'s turn (`false`).
- `history.map((squares, move) => ...)` — loops over every board snapshot; the second parameter `move` is its array index (`0, 1, 2, ...`).
- `<li key={move} className="bg-gray-700 text-white mb-1 p-1 rounded-sm">` — gives React a unique `key` for **reconciliation** and styles each history entry as a dark gray card (`bg-gray-700`) with white text (`text-white`), `4px` bottom margin (`mb-1`), `4px` padding (`p-1`), and slightly rounded corners (`rounded-sm`).
- `onClick={() => jumpTo(move)}` — wires each button to teleport `currentMove` and `xIsNext` back to that exact turn!
- `<div className="flex justify-center p-4">` — **Flexbox row container** (`flex`) that centers the Board and Move History horizontally (`justify-center`) with `16px` outer padding (`p-4`).
- `<div className="mr-16">` — adds `64px` (`16 × 4px`) of right margin so the Board and History panel have clean breathing room between them.
- `<ol className="border border-gray-400 p-1 text-lg">` — wraps the move buttons in a gray-bordered panel (`border border-gray-400`) with `4px` inner padding (`p-1`) and larger readable text (`text-lg`).

---

## 6. Quick Memory Blueprint ("Rebuild `App.jsx` From Memory in 4 Boxes")

Whenever you want to write `src/App.jsx` from a blank screen without looking, just remember these **4 boxes**:

```mermaid
flowchart LR
    B1["Box 1: Square({ value, onSquareClick }) - Stateless button"]
    B2["Box 2: Board({ xIsNext, squares, onPlay }) - Status + handleClick(i) + 3x3 grid"]
    B3["Box 3: calculateWinner(squares) - Pure loop over 8 lines"]
    B4["Box 4: export default Game() - history, xIsNext, currentMove + handlePlay + jumpTo + moves"]

    B4 --> B2 --> B1
    B2 --> B3
```

**Self-Test Checklist Before You Hit Save:**

- [ ] Did I wrap props in `{ }` (`function Square({ value, onSquareClick })`)?
- [ ] Did I copy `squares` with `squares.slice()` before editing `nextSquares[i]`?
- [ ] Did I wrap `Array(9).fill(null)` inside outer `[ ]` for `history`?
- [ ] Did I wrap parameterized handlers in arrow functions (`() => handleClick(0)` and `() => jumpTo(move)`)?
- [ ] Did I put `key={move}` on `<li>` and close `history.map(...)` with `});`?
- [ ] Did I match exact capitalization (`onPlay`, `onSquareClick`, `xIsNext`)?

---

## 7. How to Run This Project Locally

From inside the project directory:

```bash
cd tic-tac-toe
npm install
npm run dev
```

Then open the local URL printed by Vite (usually `http://localhost:5173`).

To create a production build or lint your code:

```bash
npm run build
npm run lint
```

---

## 8. Next Challenge (Level Up!)

Once you can rebuild `src/App.jsx` comfortably from memory, check out [`REQUIREMENTS.md`](./REQUIREMENTS.md) for the **Phase 2 Official React Tutorial Enhancements**:

1. Show `"You are at move #..."` as plain text for the current move.
2. Render the 3×3 grid using two nested loops instead of 9 manual `<Square />` lines.
3. Add a button to sort the move history ascending or descending.
4. Highlight the 3 winning squares and show a **Draw** message when all 9 squares are filled with no winner.
5. Display each move's `(row, col)` coordinate in the history list.
