# Tasker — React 18 + Vite 5 + Tailwind CSS v3 Engineering Guide

![React 18](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite 5](https://img.shields.io/badge/Vite-5.0.10-646CFF?style=flat-square&logo=vite&logoColor=white) ![Tailwind CSS v3](https://img.shields.io/badge/Tailwind_CSS-v3.4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![react-icons](https://img.shields.io/badge/react--icons-4.12.0-E91E63?style=flat-square&logo=react&logoColor=white) ![Core CRUD](https://img.shields.io/badge/Lesson_2.10-Core_CRUD-2EA043?style=flat-square)

> **Concise software-design guide and visual build walkthrough** for **Project 2 (Tasker — Streamlining Success with React-Powered Task Management)** from *Learn with Sumit — Reactive Accelerator (Module 2, Lesson 10)*.

Think of converting a **static two-page HTML mockup** ([`rnext/html_template/dist/`](./rnext/html_template/dist)) into a live **sticky-note command board** ([`rnext/`](./rnext)): one supervisor (`TaskBoard`) holds the master stack of task cards and hands copies down to focused helpers—a table display, a search bar, an action strip, and a reusable create/edit clipboard modal.

This guide blends four lenses:

- **Senior Software Design** — lifted state, unidirectional data flow, dual-mode form reuse, and immutability pitfalls.
- **Beginner Clarity (ELI5)** — one concrete analogy paired with the exact React term.
- **The 80/20 Principle** — the vital 20% of CRUD state mechanics powering 80%+ of interactive React apps.
- **The Feynman Technique** — analogy -> exact concept -> visual diagram -> real trap observed in code.

---

## Workspace Layout at a Glance

| Path | Purpose | Role |
| --- | --- | --- |
| [`./REQUIREMENTS.md`](./REQUIREMENTS.md) | Formal `Must` / `Should` / `Could` functional (`FR-01`–`FR-12`), NFR, edge-case, and test specifications | Target specification baseline |
| [`./rnext/`](./rnext) | Active **React 18 + Vite 5 + Tailwind CSS v3** application (`Learn-with-Sumit/rnext`, branch `2.10` + local edits) | Active project |
| [`./rnext/html_template/`](./rnext/html_template) | Static HTML + Tailwind CLI v3.3.6 mockup ([`dist/index.html`](./rnext/html_template/dist/index.html), [`dist/add-task.html`](./rnext/html_template/dist/add-task.html)) | Read-only UI template baseline |

---

## Table of Contents

- [Quick Start](#quick-start)
- [1. The 80/20 Cheat Sheet](#1-the-8020-cheat-sheet)
- [2. How the App Boots and Project Structure](#2-how-the-app-boots-and-project-structure)
- [3. Software Architecture and Design Decisions](#3-software-architecture-and-design-decisions)
- [4. Concise Step-by-Step Build Walkthrough](#4-concise-step-by-step-build-walkthrough)
- [5. Real Debugging Traps and Engineering Lessons](#5-real-debugging-traps-and-engineering-lessons)
- [6. Verification and Requirements Scorecard](#6-verification-and-requirements-scorecard)

---

## Quick Start

```bash
cd rnext           # Enter the React app directory
npm install        # Install dependencies
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run lint       # Run ESLint (requires adding an .eslintrc.* config first)
npm run build      # Build production bundle into dist/
npm run preview    # Preview the production build locally
```

> [!TIP]
> Open [`rnext/html_template/dist/index.html`](./rnext/html_template/dist/index.html) alongside `http://localhost:5173` to compare the static mockup with the live React board, then click **Edit** vs. **Add Task** to see [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx) switch modes from a single prop (`taskToUpdate`).

---

## 1. The 80/20 Cheat Sheet

Just **5 core React patterns** explain 80%+ of [`rnext/`](./rnext):

```mermaid
flowchart TD
    Root["Tasker React CRUD App"]
    C1["1. Lifted Feature State - TaskBoard owns the master deck"]
    C2["2. Props Down & Callbacks Up - One-way wiring"]
    C3["3. Dual-Mode Controlled Form - One modal creates & edits"]
    C4["4. Conditional & Keyed Lists - Empty view vs. UUID rows"]
    C5["5. Deep vs. Shallow Immutability - Clone nested objects too"]

    Root --> C1
    Root --> C2
    Root --> C3
    Root --> C4
    Root --> C5
    C1 -->|"sends state & handlers via"| C2
    C2 -->|"pre-fills or resets"| C3
    C1 -->|"drives branch & rows in"| C4
    C5 -->|"protects updates inside"| C1
```

| # | Beginner Analogy (ELI5) | Exact Technical Term | Where It Lives in `./rnext/` |
| --- | --- | --- | --- |
| **1** | One supervisor holding the master task stack | **Lifted State (`useState` Hub)** | `tasks`, `showAddModal`, `taskToUpdate` in [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx#L18-L20) |
| **2** | Passing data sheets down and calling back up on a walkie-talkie | **Unidirectional Data Flow (Props & Callbacks)** | `onSave`, `onEdit`, `onDelete`, `onFav`, `onSearch` wired in [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx#L75-L98) |
| **3** | One reusable clipboard that starts blank or pre-filled | **Dual-Mode Controlled Form + Computed Property `[name]`** | `useState(taskToUpdate \|\| ...)` & `handleChange` in [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx#L4-L25) |
| **4** | Showing an empty sign when the shelf is bare, else stamped rows | **Conditional Rendering & Keyed `.map()` Reconciliation** | `tasks.length > 0 ? <TaskList /> : <NoTasksFound />` + `key={task.id}` in [`TaskList.jsx`](./rnext/src/task/TaskList.jsx#L18-L19) |
| **5** | Photocopying both the binder and the edited page inside it | **Immutable Nested Object Updates** | `tasks.map(...)` on edit vs. shallow-copy trap in [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx#L26-L64) |

---

## 2. How the App Boots and Project Structure

### 2.1 Boot and Tailwind CSS v3 Compilation Pipeline

```mermaid
flowchart LR
    Browser["Browser requests localhost:5173"]
    HTML["rnext/index.html (#191D26 body + div#root)"]
    Vite["Vite 5.0.10 Dev Server (@vitejs/plugin-react)"]
    Main["src/main.jsx (ReactDOM.createRoot + StrictMode)"]
    CSS["src/index.css (@tailwind base, components, utilities)"]
    PostCSS["postcss.config.js + tailwind.config.js (Tailwind 3.4.0 + Autoprefixer)"]
    App["src/App.jsx (Header, HeroSection, TaskBoard, Footer)"]
    Screen["Live Dark-Theme Tasker Workspace"]

    Browser --> HTML
    HTML -->|"loads /src/main.jsx"| Vite
    Vite --> Main
    Main -->|"imports CSS"| CSS
    CSS -->|"compiled via PostCSS"| PostCSS
    Main -->|"mounts App"| App
    PostCSS --> Screen
    App --> Screen
```

### 2.2 Project Folder and Module Dependency Map

```mermaid
flowchart LR
    subgraph Entry["Root & Build Configs"]
        IdxHTML["index.html"]
        ViteCfg["vite.config.js"]
        TwCfg["tailwind.config.js + postcss.config.js"]
        PubSvg["public/vite.svg"]
    end

    subgraph Src["src/ Application Layers"]
        MainJSX["main.jsx + index.css"]
        AppJSX["App.jsx (Page Shell)"]
        Layout["Header.jsx, HeroSection.jsx, Footer.jsx"]
        Board["task/TaskBoard.jsx (State Hub)"]
        TaskUI["task/ (SearchTask, TaskActions, TaskList, AddTaskModal, NoTasksFound)"]
        Assets["assets/ (lws-logo-en.svg, frame.png)"]
    end

    PubSvg -.->|"favicon at /vite.svg"| IdxHTML
    IdxHTML --> MainJSX
    ViteCfg -.->|"react() plugin"| MainJSX
    TwCfg -.->|"scans index.html & src/"| MainJSX
    MainJSX --> AppJSX
    AppJSX --> Layout
    AppJSX --> Board
    Board --> TaskUI
    Layout -->|"ES imports"| Assets
```

### 2.3 Tooling & Config Observations

| Area | Verified Setup in `./rnext/` | Engineering Note |
| --- | --- | --- |
| **Core Stack** | React `18.2.0`, Vite `5.0.10`, Tailwind CSS `3.4.0`, `react-icons` `4.12.0` | Versions match across [`package.json`](./rnext/package.json), [`package-lock.json`](./rnext/package-lock.json), and [`yarn.lock`](./rnext/yarn.lock). |
| **Styling Pipeline** | [`postcss.config.js`](./rnext/postcss.config.js) + [`tailwind.config.js`](./rnext/tailwind.config.js) + [`src/index.css`](./rnext/src/index.css) | Classic Tailwind v3 PostCSS build; [`src/App.css`](./rnext/src/App.css) and `src/assets/react.svg` remain unused Vite starter files. |
| **Package Metadata & Lint** | `"name": "tic-tac-toe"`; `eslint` `8.56.0` in `devDependencies` | Inherited starter name from Project 1; `npm run lint` script exists, but no `.eslintrc.*` config file is present in [`./rnext/`](./rnext). |

### 2.4 Annotated File Map

```text
rnext/
├── index.html                   # Page title "Tasker", dark body (#191D26), /vite.svg, #root
├── package.json                 # React 18.2.0, react-icons 4.12.0, Vite 5.0.10, Tailwind 3.4.0
├── vite.config.js               # Registers @vitejs/plugin-react
├── postcss.config.js            # Runs tailwindcss + autoprefixer
├── tailwind.config.js           # Scans ./index.html and ./src/**/*.{js,ts,jsx,tsx}
├── html_template/               # Static Tailwind CLI v3.3.6 reference (dist/index.html, add-task.html)
├── public/
│   └── vite.svg                 # Static favicon referenced by index.html
└── src/
    ├── main.jsx                 # Mounts <App /> inside <React.StrictMode>
    ├── index.css                # @tailwind base / components / utilities
    ├── App.css                  # Unused Vite starter stylesheet (not imported)
    ├── App.jsx                  # Assembles Header, centered (HeroSection + TaskBoard), Footer
    ├── Header.jsx               # Fixed top nav bar importing lws-logo-en.svg
    ├── HeroSection.jsx          # 2-column intro banner importing frame.png
    ├── Footer.jsx               # Copyright footer
    ├── assets/                  # lws-logo-en.svg, frame.png, unused react.svg
    └── task/                    # Feature-scoped CRUD modules
        ├── TaskBoard.jsx        # Stateful hub: tasks, showAddModal, taskToUpdate + 7 handlers
        ├── SearchTask.jsx       # Controlled search form + inline search SVG
        ├── TaskActions.jsx      # "Your Tasks" header + Add Task & Delete All buttons
        ├── TaskList.jsx         # Keyed table + FaStar favorite toggle + Edit / Delete actions
        ├── AddTaskModal.jsx     # Dual-mode Create/Edit modal with computed-key handleChange
        └── NoTasksFound.jsx     # Empty-state message when tasks.length === 0
```

---

## 3. Software Architecture and Design Decisions

### 3.1 Component Hierarchy and Unidirectional Data Flow

Data flows **down** via props (solid arrows), while user intents travel **up** via callback props (dotted arrows):

```mermaid
flowchart TD
    App["App.jsx (Layout Shell)"]
    Hdr["Header.jsx"]
    Hero["HeroSection.jsx"]
    Board["TaskBoard.jsx (Owns tasks, showAddModal, taskToUpdate)"]
    Ftr["Footer.jsx"]

    Search["SearchTask.jsx (Local searchTerm)"]
    Actions["TaskActions.jsx"]
    List["TaskList.jsx (FaStar + Rows)"]
    Empty["NoTasksFound.jsx"]
    Modal["AddTaskModal.jsx (Local task draft + isAdd)"]

    App --> Hdr
    App --> Hero
    App --> Board
    App --> Ftr

    Board -->|"onSearch"| Search
    Board -->|"onAddClick, onDeleteAllClick"| Actions
    Board -->|"when tasks exist: tasks + handlers"| List
    Board -->|"when tasks empty"| Empty
    Board -->|"when showAddModal: taskToUpdate, onSave, onCloseClick"| Modal

    Search -.->|"onSearch(searchTerm)"| Board
    Actions -.->|"open modal / delete all"| Board
    List -.->|"onFav(id), onEdit(task), onDelete(id)"| Board
    Modal -.->|"onSave(task, isAdd) / onCloseClick()"| Board
```

### 3.2 Dual-Mode Modal Create vs. Edit Round-Trip

```mermaid
sequenceDiagram
    actor User
    participant Board as TaskBoard
    participant Modal as AddTaskModal

    alt Create New Task
        User->>Board: Click "Add Task"
        Board->>Modal: Mount with taskToUpdate = null
        Note over Modal: Initializes blank task with crypto.randomUUID() and isAdd = true
        User->>Modal: Fill fields and click Save
        Modal->>Board: onSave(newTask, true)
        Board->>Board: Append [...tasks, newTask], close modal, reset taskToUpdate
    else Edit Existing Task
        User->>Board: Click row "Edit"
        Board->>Modal: Mount with taskToUpdate = selectedTask
        Note over Modal: Pre-fills form with selectedTask and isAdd = false
        User->>Modal: Update fields and click Save
        Modal->>Board: onSave(updatedTask, false)
        Board->>Board: Replace matching id via tasks.map(), close modal, reset taskToUpdate
    end
    opt User clicks Close
        User->>Modal: Click Close (type='button')
        Modal->>Board: onCloseClick() closes modal without mutating tasks
    end
```

### 3.3 Five Key Design Decisions

1. **Single Stateful Feature Hub (`TaskBoard.jsx`)** — Concentrating `tasks`, `showAddModal`, and `taskToUpdate` inside [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx#L18-L20) keeps `TaskActions`, `TaskList`, and `NoTasksFound` completely stateless and synchronized from one source of truth.
2. **Conditional Unmount for Clean Modal Reuse** — Mounting `{showAddModal && <AddTaskModal ... />}` ([`TaskBoard.jsx#L75-L81`](./rnext/src/task/TaskBoard.jsx#L75-L81)) guarantees [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx#L4-L13) re-runs its `useState(taskToUpdate || ...)` initializer on every open—preventing stale drafts from leaking between Create and Edit sessions.
3. **Unified Computed-Property Form Handler** — One `handleChange` function updates `title`, `description`, `tags` (split on `","`), and `priority` via `[name]: value` ([`AddTaskModal.jsx#L15-L25`](./rnext/src/task/AddTaskModal.jsx#L15-L25)) instead of duplicating four `useState` setters.
4. **Native Form Submission + Explicit `type="button"` Close** — Wiring `<form onSubmit={(e) => { e.preventDefault(); onSave(task, isAdd); }}>` and setting `type="button"` on **Close** ([`AddTaskModal.jsx#L29-L32`](./rnext/src/task/AddTaskModal.jsx#L29-L32), [`#L99-L105`](./rnext/src/task/AddTaskModal.jsx#L99-L105)) enforces HTML5 `required` fields and stops **Close** from accidentally submitting (an improvement over upstream `2.10`).
5. **Feature-Scoped Folder & Bundled Assets** — Grouping all 6 CRUD components under [`src/task/`](./rnext/src/task) separates domain logic from chrome (`Header`, `HeroSection`, `Footer`), while ES-importing `lws-logo-en.svg` and `frame.png` ensures Vite fingerprints production assets.

---

## 4. Concise Step-by-Step Build Walkthrough

*Milestones combine verified `rnext/` git commits (`fda0190`, `28449c2`, `6eae2de`, `876a7ae`, `81ebad5`) and local working-tree edits; internal component-creation order within commit `28449c2` is **inferred from the codebase**.*

```mermaid
flowchart TD
    S1["Step 1: Scaffold Vite 5 + React 18 + Tailwind v3 alongside html_template/"]
    S2["Step 2: Port static page chrome (Header, HeroSection, Footer, App)"]
    S3["Step 3: Build TaskBoard hub, seeded TaskList (FaStar), TaskActions & NoTasksFound"]
    S4["Step 4: Build dual-mode AddTaskModal (Create/Edit + computed-key handleChange)"]
    S5["Step 5: Wire Delete, Delete All, Favorite toggle & SearchTask callbacks"]
    S6["Step 6: Apply fixes (reset taskToUpdate, form onSubmit + type='button' Close)"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

- **Step 1 — Template & Toolchain:** Placed the static HTML mockup in [`rnext/html_template/`](./rnext/html_template) and configured Vite 5, React 18, `react-icons` (`4.12.0`), and Tailwind CSS v3 PostCSS in [`rnext/`](./rnext).
- **Step 2 — Static Layout Chrome:** Extracted the navbar, hero banner, and footer from [`html_template/dist/index.html`](./rnext/html_template/dist/index.html) into [`Header.jsx`](./rnext/src/Header.jsx), [`HeroSection.jsx`](./rnext/src/HeroSection.jsx), [`Footer.jsx`](./rnext/src/Footer.jsx), and [`App.jsx`](./rnext/src/App.jsx).
- **Step 3 — Task Board & Table View:** Created [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx) seeded with `defaultTask` (`crypto.randomUUID()`), paired with [`TaskActions.jsx`](./rnext/src/task/TaskActions.jsx), [`TaskList.jsx`](./rnext/src/task/TaskList.jsx) (`FaStar`), and [`NoTasksFound.jsx`](./rnext/src/task/NoTasksFound.jsx).
- **Step 4 — Dual-Mode Modal:** Ported [`html_template/dist/add-task.html`](./rnext/html_template/dist/add-task.html) into [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx) so one form handles both Create (`isAdd = true`) and Edit (`isAdd = false`).
- **Step 5 — Interactive Handlers:** Added `handleDeleteTask`, `handleDeleteAllClick`, `handleFavorite`, and `handleSearch` + [`SearchTask.jsx`](./rnext/src/task/SearchTask.jsx).
- **Step 6 — Bugfixes & Local Hardening:** Commit `6eae2de` fixed stale `taskToUpdate` on save, commit `876a7ae` documented the favorite shallow-copy fix upstream, and local edits upgraded modal saving to `<form onSubmit>` with `type="button"` on Close.

---

## 5. Real Debugging Traps and Engineering Lessons

```mermaid
flowchart TD
    Start["Toggling task.isFavorite Inside TaskBoard.handleFavorite(taskId)"]

    subgraph Bad["TRAP (Active in Codebase): Shallow Array Spread + Nested Mutation"]
        B1["const newTasks = [...tasks] copies outer array only"]
        B2["newTasks[idx].isFavorite = !... mutates shared task object in place"]
        B3["Violates React immutability & risks double-toggle under StrictMode"]
        B1 -.->|"shares object ref"| B2 -.->|"corrupts state"| B3
    end

    subgraph Good["FIX (Upstream Commit 876a7ae): Immutable .map() + Object Spread"]
        G1["tasks.map() returns a cloned task object for the matching taskId"]
        G2["Clones both the outer array AND the toggled task object"]
        G3["Safe under React 18 StrictMode & predictable re-renders"]
        G1 --> G2 --> G3
    end

    Start --> Bad
    Start --> Good
```

> [!WARNING]
> **Two high-impact state bugs remain active in [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx):** (1) `handleFavorite` mutates a nested object inside a shallow array copy, and (2) `handleSearch` overwrites `tasks` with `setTasks([...filtered])`, permanently discarding non-matching tasks when you clear the search box.

| Trap / Common Pitfall | Root Cause | Exact Fix |
| --- | --- | --- |
| **Shallow-copy mutation in `handleFavorite`** *(Observed in codebase & git `876a7ae`)* | `[...tasks]` clones only the array, not the task objects inside it ([`TaskBoard.jsx#L59-L64`](./rnext/src/task/TaskBoard.jsx#L59-L64)). | Clone the target object: `setTasks(tasks.map((t) => (t.id === taskId ? { ...t, isFavorite: !t.isFavorite } : t)))`. |
| **Destructive search wipes `tasks`** *(Observed in codebase)* | `setTasks([...filtered])` replaces the master list with search results ([`TaskBoard.jsx#L66-L71`](./rnext/src/task/TaskBoard.jsx#L66-L71)). | Store `searchTerm` separately and derive `visibleTasks` during render (plus 300ms `useDebounce`). |
| **In-place mutation in `handleDeleteAllClick`** *(Observed in codebase)* | `tasks.length = 0` mutates current state before `setTasks([...tasks])` ([`TaskBoard.jsx#L54-L57`](./rnext/src/task/TaskBoard.jsx#L54-L57)). | Replace both lines with a single immutable call: `setTasks([])`. |
| **Implicit global `event` in `SearchTask`** *(Observed in codebase)* | `onChange={() => setSearchTerm(event.target.value)}` omits the parameter and relies on deprecated `window.event` ([`SearchTask.jsx#L18`](./rnext/src/task/SearchTask.jsx#L18)). | Accept the synthetic event explicitly: `onChange={(e) => setSearchTerm(e.target.value)}`. |
| **Stale `taskToUpdate` stuck in Edit mode** *(Observed in git `6eae2de`)* | Closing the modal after editing without resetting `taskToUpdate` caused **Add Task** to reopen the previous task. | Always reset both `setShowAddModal(false)` and `setTaskToUpdate(null)` on save and close ([`TaskBoard.jsx#L35-L47`](./rnext/src/task/TaskBoard.jsx#L35-L47)). |
| **Raw `tags.split(",")` & duplicate keys** *(Observed in codebase)* | Untrimmed/duplicate tags create blank badges and collide `key={tag}` ([`AddTaskModal.jsx#L18-L20`](./rnext/src/task/AddTaskModal.jsx#L18-L20), [`TaskList.jsx#L32`](./rnext/src/task/TaskList.jsx#L32)). | Trim, strip empties, and deduplicate tags case-insensitively on save. |
| **Missing `Inter` font & `absolute` modal offset** *(Observed in codebase)* | [`index.html#L9`](./rnext/index.html#L9) uses `font-[Inter]` without Google Fonts from [`html_template/dist/index.html#L11-L13`](./rnext/html_template/dist/index.html#L11-L13); [`AddTaskModal.jsx#L28-L33`](./rnext/src/task/AddTaskModal.jsx#L28-L33) hardcodes `top-1/4 left-1/3`. | Add the Google Fonts `<link>` in `index.html` and center the modal with `fixed inset-0 z-50 flex items-center justify-center`. |

---

## 6. Verification and Requirements Scorecard

Audited directly against [`REQUIREMENTS.md`](./REQUIREMENTS.md) and [`rnext/src/`](./rnext/src):

| Requirement | Status | Proof in `./rnext/` |
| --- | --- | --- |
| **Course Brief: Static HTML-to-React Conversion** | ✅ Done | 10 modular `.jsx` components in [`rnext/src/`](./rnext/src) porting [`html_template/dist/index.html`](./rnext/html_template/dist/index.html) and [`add-task.html`](./rnext/html_template/dist/add-task.html) |
| **FR-01 / FR-02: Create Task & Validation (`Must`)** | 🟡 Partial | Modal creates `title`, `description`, `tags`, `priority` with `crypto.randomUUID()` & HTML5 `required` ([`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx)); missing `dueDate`, `owner`, tag trim/dedupe, inline errors, `status`/timestamps |
| **FR-03: Task List & Seed Data (`Must` / `Should`)** | 🟡 Partial | Table renders star, title, description, tags, priority, `Delete`/`Edit` + 1 `defaultTask` ([`TaskList.jsx`](./rnext/src/task/TaskList.jsx), [`TaskBoard.jsx#L10-L18`](./rnext/src/task/TaskBoard.jsx#L10-L18)); missing checkboxes, `dueDate`, `owner`, inline `status` |
| **FR-04: Dual Empty States (`Must`)** | 🟡 Partial | Renders [`NoTasksFound.jsx`](./rnext/src/task/NoTasksFound.jsx) when `tasks.length === 0`; does not distinguish 0 total tasks (`Add Task` CTA) vs. 0 filter matches (`Reset Filters` CTA) |
| **FR-05 / FR-06: 300ms Debounced Search (`Must`)** | 🟡 Partial | Manual-submit title search works ([`SearchTask.jsx`](./rnext/src/task/SearchTask.jsx), [`TaskBoard.jsx#L66-L71`](./rnext/src/task/TaskBoard.jsx#L66-L71)); missing 300ms `useDebounce`, multi-field/multi-token matching, clear (`×`/`Esc`), and non-destructive filtering |
| **FR-07: Categorize & Filter (`Must`)** | ❌ Missing | Dynamic `Tag`, `Priority`, and `Owner` filters, clickable tag pills, and `Reset Filters` are not yet implemented |
| **FR-08: Group By View (`Should`)** | ⏳ Planned | Deferred `Should` grouping (`None`, `Tag`, `Priority`, `Owner`) with per-group counts |
| **FR-09: Favorite Toggle & Filter (`Must` / `Should`)** | 🟡 Partial | One-click `FaStar` toggle works ([`TaskList.jsx#L21-L23`](./rnext/src/task/TaskList.jsx#L21-L23)); needs immutable object clone in `handleFavorite`, `aria-pressed`, and `Favorites Only` filter (`Should`) |
| **FR-10: Status Tracking & Overdue (`Must`)** | ❌ Missing | `status` (`To Do`/`In Progress`/`Done`), inline `<select>`, `StatusSummaryBar`, and overdue badge are not yet implemented |
| **FR-11: Edit Task Modal (`Must`)** | 🟡 Partial | Reuses pre-filled [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx), updates immutably via `tasks.map`, cancels cleanly via `Close`; missing `Esc`/backdrop dismiss & `createdAt` preservation |
| **FR-12: Single, Multi-Select & Delete All (`Must`)** | 🟡 Partial | Single-row `Delete` and `Delete All` work ([`TaskBoard.jsx#L49-L57`](./rnext/src/task/TaskBoard.jsx#L49-L57)); missing row checkboxes / `Select All (Visible)` / bulk delete, `ConfirmDialog`, and immutable `setTasks([])` |
| **NFR-01–NFR-05 & `Could` Extras** | ⏳ Planned | Full immutability fixes, 300ms debounce, accessible focus-trapped modals, mobile card layout (`<1024px`), optional `localStorage` persistence & sorting |

---

> [!NOTE]
> **Build provenance:** **Learn with Sumit — Reactive Accelerator (Module 2, Lesson 10 — Project 2: Tasker)** | Audited `2026-12-08` against [`./rnext/`](./rnext) (branch `2.10` + local edits) and [`./REQUIREMENTS.md`](./REQUIREMENTS.md) | Checks: static codebase & git-history inspection + PowerShell 5.1 link, Mermaid, and lockfile version audit (`npm run lint` / `npm run build` not run because `node.exe` was unavailable on PATH in this environment).
