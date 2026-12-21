# Tasker (React Task Manager)

![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.0.10-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![react-icons](https://img.shields.io/badge/react--icons-4.12.0-E91E63?style=flat-square)
![ESLint](https://img.shields.io/badge/ESLint-8.56.0-4B32C3?style=flat-square&logo=eslint&logoColor=white)

A client-side dark-theme task manager built with React 18, Vite 5, Tailwind CSS v3, and `react-icons`, supporting in-memory create, edit, delete, favorite toggle, and title search.

## Features

- Create and edit tasks through a single dual-mode modal (`AddTaskModal`) with comma-separated tags and priority levels.
- Toggle favorite stars (`FaStar` from `react-icons`) on any task row.
- Delete individual tasks or clear the entire list, falling back to an empty-state message (`NoTasksFound`).
- Search tasks by title from the top action bar.
- Responsive dark UI (`#191D26`) styled with Tailwind CSS v3, migrated from the included `html_template/` baseline.

## Quick Start

Requires Node.js and npm. Run from this folder:

```bash
cd rnext
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`). Build with `npm run build` or preview the bundle with `npm run preview`. See [Section 4](#4-known-issues--engineering-notes) before running `npm run lint`.

## 1. How It Works

All application data lives in [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx) using React `useState` (in-memory state; refreshing the browser resets tasks to the single default entry). Child components are mostly display-only: they receive tasks or callbacks as props (inputs passed from parent to child) and call those handlers when the user clicks **Add**, **Edit**, **Delete**, **Star**, or **Search**.

```mermaid
flowchart TD
    App["App.jsx (Page Shell)"] --> Header["Header.jsx (Navbar)"]
    App --> Hero["HeroSection.jsx (Banner)"]
    App --> Board["TaskBoard.jsx (State Hub)"]
    App --> Footer["Footer.jsx (Copyright)"]

    Board -->|"taskToUpdate, onSave, onCloseClick"| Modal["AddTaskModal.jsx (Create/Edit)"]
    Board -->|"onSearch"| Search["SearchTask.jsx (Search Form)"]
    Board -->|"onAddClick, onDeleteAllClick"| Actions["TaskActions.jsx (Toolbar)"]
    Board -->|"tasks, onEdit, onDelete, onFav"| List["TaskList.jsx (Table)"]
    Board -->|"when tasks.length == 0"| Empty["NoTasksFound.jsx"]

    Modal -.->|"onSave(task, isAdd)"| Board
    Search -.->|"onSearch(searchTerm)"| Board
    Actions -.->|"onAddClick / onDeleteAllClick"| Board
    List -.->|"onEdit / onDelete / onFav"| Board
```

Creating or editing a task follows one shared modal round-trip:

```mermaid
sequenceDiagram
    participant User
    participant Trigger as TaskActions / TaskList
    participant Board as TaskBoard.jsx
    participant Modal as AddTaskModal.jsx

    User->>Trigger: Click "Add Task" or "Edit"
    Trigger->>Board: setShowAddModal(true) (and setTaskToUpdate for edit)
    Board->>Modal: Mount with taskToUpdate (null or task)
    User->>Modal: Edit fields and submit form
    Modal->>Board: onSave(task, isAdd)
    Board->>Board: Append or replace task by id, close modal, reset taskToUpdate
```

## 2. Project Structure

```text
#2_Tasker-StreamliningSuccessWithReactPoweredTaskManagement/
├── README.md                  # This guide
└── rnext/                     # Runnable Vite + React app (nested git repo)
    ├── index.html             # HTML shell (dark body bg-[#191D26])
    ├── package.json           # Dependencies and npm scripts
    ├── vite.config.js         # Vite + React plugin config
    ├── tailwind.config.js     # Tailwind v3 content globs
    ├── postcss.config.js      # PostCSS (tailwindcss + autoprefixer)
    ├── html_template/         # Original static HTML/Tailwind design baseline
    ├── public/vite.svg        # Public static asset
    └── src/
        ├── main.jsx           # Entry point; mounts <App /> in StrictMode
        ├── index.css          # Tailwind v3 @tailwind directives
        ├── App.jsx            # Layout: Header, HeroSection, TaskBoard, Footer
        ├── App.css            # Unused Vite starter stylesheet
        ├── Header.jsx         # Fixed top navbar with LWS logo
        ├── HeroSection.jsx    # Two-column hero banner with frame.png
        ├── Footer.jsx         # Copyright footer
        ├── assets/            # lws-logo-en.svg, frame.png, unused react.svg
        └── task/
            ├── TaskBoard.jsx      # State hub & all CRUD/search/favorite handlers
            ├── AddTaskModal.jsx   # Dual-mode Create/Edit form modal
            ├── SearchTask.jsx     # Controlled search input form
            ├── TaskActions.jsx    # "Add Task" and "Delete All" buttons
            ├── TaskList.jsx       # Task table with star, tags, Edit/Delete
            └── NoTasksFound.jsx   # Empty-state message
```

Key files: [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx), [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx), [`TaskList.jsx`](./rnext/src/task/TaskList.jsx), [`SearchTask.jsx`](./rnext/src/task/SearchTask.jsx), [`App.jsx`](./rnext/src/App.jsx), [`package.json`](./rnext/package.json), [`index.html`](./rnext/index.html), [`html_template/`](./rnext/html_template).

## 3. Architecture & Key Decisions

1. **Single state hub in [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx):** Owns `tasks` (seeded with one default task), `showAddModal`, and `taskToUpdate`. Keeping state here avoids prop drilling across unrelated layout components (`Header`, `HeroSection`, `Footer`).
2. **Dual-mode [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx):** One form serves both Create and Edit via `useState(!taskToUpdate)` for `isAdd`. A computed-property `handleChange` updates text inputs and splits `tags` on `","`:

   ```jsx
   const [isAdd, setIsAdd] = useState(!taskToUpdate);
   const handleChange = (evt) => {
     const name = evt.target.name;
     let value = evt.target.value;
     if (name === 'tags') value = value.split(",");
     setTask({ ...task, [name]: value });
   };
   ```

3. **Client-side IDs via `crypto.randomUUID()`:** New tasks generate unique IDs natively in the browser with no backend or UUID package required (used in both [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx) and [`AddTaskModal.jsx`](./rnext/src/task/AddTaskModal.jsx)).
4. **Native form validation:** Relies on HTML5 `required` attributes and `onSubmit` inside `AddTaskModal`, keeping validation logic minimal with no external form library.
5. **Tailwind v3 + static template baseline:** [`index.css`](./rnext/src/index.css) uses `@tailwind base/components/utilities` compiled via [`postcss.config.js`](./rnext/postcss.config.js) and [`tailwind.config.js`](./rnext/tailwind.config.js), ported directly from [`rnext/html_template/`](./rnext/html_template).
6. **Task data shape:** Every task object holds six fields: `id` (UUID string), `title`, `description`, `tags` (string array), `priority` (`"Low"` / `"Medium"` / `"High"`), and `isFavorite` (boolean).

## 4. Known Issues & Engineering Notes

| Area | Tag | Observation | Impact / Fix |
| --- | --- | --- | --- |
| [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx) (`handleSearch`) | **Code issue** | Overwrites `tasks` state with the title-filtered subset (`setTasks([...filtered])`). | Clearing the search box cannot restore previously hidden tasks. Fix: store `searchTerm` separately and derive filtered tasks during render. |
| [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx) (`handleFavorite`) | **Code issue** | Mutates `newTasks[taskIndex].isFavorite` directly on a shallow copy `[...tasks]`. | Violates React immutability (can cause skipped updates or StrictMode double-toggle issues). Fix: replace with `tasks.map(...)` returning a new object. |
| [`TaskBoard.jsx`](./rnext/src/task/TaskBoard.jsx) (`handleDeleteAllClick`) | **Code issue** | Mutates the existing state array with `tasks.length = 0` before calling `setTasks([...tasks])`. | Direct state mutation. Fix: call `setTasks([])`. |
| [`SearchTask.jsx`](./rnext/src/task/SearchTask.jsx) (`onChange`) | **Code issue** | Calls `setSearchTerm(event.target.value)` relying on the implicit global `window.event`. | Fragile / fails in strict contexts or non-browser tests. Fix: accept `(e)` in `onChange={(e) => setSearchTerm(e.target.value)}`. |
| [`TaskList.jsx`](./rnext/src/task/TaskList.jsx) (`tags`) | **Code issue** | Uses `key={tag}` when mapping task tags. | Duplicate or trailing-comma tags produce React key warnings. Fix: sanitize tags on save or use a stable composite key. |
| [`rnext/`](./rnext) | **Config note** | `npm run lint` exists in [`package.json`](./rnext/package.json), but no `.eslintrc.*` config file is present. | `npm run lint` cannot run with project rules until an ESLint 8 config is added. |
| [`package.json`](./rnext/package.json) & [`index.html`](./rnext/index.html) | **Config note** | Package `"name"` is still `"tic-tac-toe"`; `index.html` sets `font-[Inter]` without loading the `Inter` font; `src/App.css` and `src/assets/react.svg` are unused. | Cosmetic/starter leftovers; no functional break in Vite dev/build. |

## 5. Scripts & Verification

Exact scripts from [`rnext/package.json`](./rnext/package.json):

| Command | Runs | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start local development server with HMR (hot reload). |
| `npm run build` | `vite build` | Bundle production assets into `dist/`. |
| `npm run lint` | `eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0` | Lint JS/JSX (requires adding an `.eslintrc.*` file; see Section 4). |
| `npm run preview` | `vite preview` | Serve the production `dist/` bundle locally. |

> [!NOTE]
> **Provenance:** `#2_Tasker-StreamliningSuccessWithReactPoweredTaskManagement` · Audited `2026-12-21` · App folder: `./rnext` (nested git repo, branch `2.10`) · Checks: static inspection + PowerShell README link/Mermaid/version audit (no `npm run build` or `npm run lint` executed in this audit).
