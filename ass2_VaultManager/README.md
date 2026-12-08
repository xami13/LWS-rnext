# VaultManager — Vite + React + Tailwind CSS Engineering Guide

![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.4.2-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.3.5-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-10.16.0-4B32C3?style=flat-square&logo=eslint&logoColor=white)

> A dark-themed credential bookmark manager built with Vite, React 19, and Tailwind CSS v4 using zero third-party UI, form, or icon libraries.

Think of **VaultManager** as a **glass-fronted filing cabinet**: one form drops new cards into the drawer, local switches peek behind individual passwords, and search/sort lenses rearrange what you see without touching the original cards.

- **Senior Software Design:** Unidirectional data flow from [`App.jsx`](./vault-manager/src/App.jsx), derived filter/sort pipelines, isolated per-card visibility state, and pure JS utility modules.
- **Beginner Clarity (ELI5):** Plain analogies mapped to exact React concepts (controlled inputs, lifted state, derived lists, immutable sorting).
- **80/20 Principle:** Five core mechanics power 100% of VaultManager's interactive features.
- **Feynman Technique:** Every core behavior pairs a concept with a diagram and concrete debugging trap.

![VaultManager Screenshot](./screenshot.png)

## Workspace Layout at a Glance

| Folder / File | Purpose | Role |
| --- | --- | --- |
| [`./vault-manager/`](./vault-manager) | Vite + React + Tailwind CSS v4 implementation | Active application |
| [`./rnext/`](./rnext) | Starter HTML/Tailwind template (`assignment-2-batch-4`) | Visual & requirements baseline |
| [`./screenshot.png`](./screenshot.png) | Running application capture | Visual showcase |

## Table of Contents

- [1. The 80/20 Cheat Sheet](#1-the-8020-cheat-sheet)
- [2. How the App Boots & Project Structure](#2-how-the-app-boots--project-structure)
- [3. Software Architecture & Design Decisions](#3-software-architecture--design-decisions)
- [4. Concise Step-by-Step Build Walkthrough](#4-concise-step-by-step-build-walkthrough)
- [5. Real Debugging Traps & Engineering Lessons](#5-real-debugging-traps--engineering-lessons)
- [6. Verification & Requirements Scorecard](#6-verification--requirements-scorecard)

## Quick Start

```powershell
cd vault-manager
npm install
npm run dev
```

Available scripts from [`vault-manager/package.json`](./vault-manager/package.json):

```powershell
npm run dev      # Start Vite dev server with HMR
npm run build    # Production bundle via Vite
npm run lint     # Run ESLint across the project
npm run preview  # Preview the production build locally
```

> [!TIP]
> Keep [`./rnext/index.html`](./rnext/index.html) open beside `npm run dev` whenever auditing visual parity against the starter template.

## 1. The 80/20 Cheat Sheet

```mermaid
flowchart TD
    State["Single Source of Truth (bookmarks, searchQuery, sortBy)"]
    Form["Controlled Form + Pure Validation"]
    Meta["URL Meta Parser (Name, Badge, Host)"]
    Pipe["Derived Filter -> Immutable Sort"]
    Local["Per-Card Local Reveal Toggle"]

    Form -->|"valid entry"| State
    Meta -->|"name & 2-char badge"| State
    State -->|"visibleBookmarks"| Pipe
    Pipe -->|"stable key={id}"| Local
```

| # | Beginner Analogy (ELI5) | Technical Term | Where It Lives |
| --- | --- | --- | --- |
| 1 | A clipboard that checks every box before filing | Controlled Inputs & Field-Level Validation | [`BookmarkForm.jsx`](./vault-manager/src/components/bookmarks/BookmarkForm.jsx), [`validateBookmark.js`](./vault-manager/src/utils/validateBookmark.js) |
| 2 | Reading a street address to infer the shop name and initials | Pure URL Parsing & Domain Derivation | [`bookmarkMeta.js`](./vault-manager/src/utils/bookmarkMeta.js) |
| 3 | Looking through tinted glasses without editing the list | Derived State (Filter + Immutable Sort) | [`App.jsx`](./vault-manager/src/App.jsx), [`sortBookmarks.js`](./vault-manager/src/utils/sortBookmarks.js) |
| 4 | A private privacy shutter on each individual card | Component-Local `useState` Isolation | [`BookmarkCard.jsx`](./vault-manager/src/components/bookmarks/BookmarkCard.jsx) |
| 5 | A wall clock that greets you and prints today's date | Pure `Date` & `Intl.DateTimeFormat` Helpers | [`Header.jsx`](./vault-manager/src/components/layout/Header.jsx), [`dateTime.js`](./vault-manager/src/utils/dateTime.js) |

## 2. How the App Boots & Project Structure

```mermaid
flowchart LR
    B["Browser"] --> H["index.html (dark body & /logo.svg)"]
    H --> V["Vite 8 + @tailwindcss/vite"]
    V --> M["src/main.jsx (StrictMode)"]
    M --> C["src/index.css (@import 'tailwindcss')"]
    M --> A["src/App.jsx (Root State)"]
    A --> U["Header + Form + Toolbar + Grid + Footer"]
```

| Config / Entry | Role | Key Setting |
| --- | --- | --- |
| [`index.html`](./vault-manager/index.html) | HTML shell & favicon | `bg-neutral-900 text-white` on `<body>`, `/logo.svg` |
| [`vite.config.js`](./vault-manager/vite.config.js) | Dev & build bundler | `plugins: [react(), tailwindcss()]` |
| [`src/index.css`](./vault-manager/src/index.css) | Tailwind v4 entry | Single `@import "tailwindcss";` directive |
| [`src/main.jsx`](./vault-manager/src/main.jsx) | React DOM mount | Mounts `<App />` inside `<StrictMode>` |

```text
vault-manager/
├── public/
│   └── logo.svg
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── bookmarks/
    │   │   ├── BookmarkCard.jsx
    │   │   ├── BookmarkForm.jsx
    │   │   ├── BookmarkGrid.jsx
    │   │   ├── BookmarkToolbar.jsx
    │   │   └── EmptyState.jsx
    │   └── layout/
    │       ├── Footer.jsx
    │       └── Header.jsx
    ├── data/
    │   └── initialBookmarks.js
    └── utils/
        ├── bookmarkMeta.js
        ├── dateTime.js
        ├── sortBookmarks.js
        └── validateBookmark.js
```

## 3. Software Architecture & Design Decisions

```mermaid
flowchart TD
    App["App.jsx (bookmarks, searchQuery, sortBy)"]
    Header["Header.jsx (Dynamic Greeting & Date)"]
    Form["BookmarkForm.jsx (formData, errors)"]
    Toolbar["BookmarkToolbar.jsx (isSortOpen)"]
    Grid["BookmarkGrid.jsx"]
    Card["BookmarkCard.jsx (isPasswordVisible)"]
    Empty["EmptyState.jsx (Not Found)"]
    Footer["Footer.jsx"]

    App --> Header
    App -->|"onAddBookmark"| Form
    Form -.->|"validated entry"| App
    App -->|"searchQuery, sortBy"| Toolbar
    Toolbar -.->|"onSearchChange, onSortChange"| App
    App -->|"visibleBookmarks, searchQuery"| Grid
    Grid -->|"bookmark + key={id}"| Card
    Grid -->|"when length === 0"| Empty
    Empty -.->|"onClearSearch"| App
    App --> Footer
```

```mermaid
sequenceDiagram
    actor User
    participant Form as BookmarkForm
    participant App as App State
    participant Utils as bookmarkMeta & sortBookmarks
    participant Grid as BookmarkGrid

    User->>Form: Fill URL, color, category, username, password
    Form->>Form: Run validateBookmarkForm
    Form-->>App: Call onAddBookmark with trimmed payload
    App->>Utils: Derive name and 2-char badge from URL
    App->>App: Prepend new bookmark with timestamp
    App->>Utils: Filter by searchQuery and sort immutably
    App-->>Grid: Render visibleBookmarks
```

1. **Lifted list state, local UI state:** `bookmarks`, `searchQuery`, and `sortBy` live in [`App.jsx`](./vault-manager/src/App.jsx) because sibling components share them; `formData`/`errors`, `isSortOpen`, and `isPasswordVisible` stay local inside [`BookmarkForm.jsx`](./vault-manager/src/components/bookmarks/BookmarkForm.jsx), [`BookmarkToolbar.jsx`](./vault-manager/src/components/bookmarks/BookmarkToolbar.jsx), and [`BookmarkCard.jsx`](./vault-manager/src/components/bookmarks/BookmarkCard.jsx).
2. **Inline hex tint for arbitrary brand colors:** Because Tailwind v4 cannot generate utility classes for arbitrary runtime `<input type="color">` values, [`BookmarkCard.jsx`](./vault-manager/src/components/bookmarks/BookmarkCard.jsx) applies `backgroundColor: "${bookmark.color}1a"` (~10% alpha) and `color: bookmark.color`.
3. **Pure utility separation:** Date formatting ([`dateTime.js`](./vault-manager/src/utils/dateTime.js)), form validation ([`validateBookmark.js`](./vault-manager/src/utils/validateBookmark.js)), URL metadata derivation ([`bookmarkMeta.js`](./vault-manager/src/utils/bookmarkMeta.js)), and immutable sorting ([`sortBookmarks.js`](./vault-manager/src/utils/sortBookmarks.js)) contain zero React imports so they remain easy to read and test.
4. **Zero extra dependencies or hooks:** Uses only standard React `useState`, props, events, and native browser APIs (`URL`, `Intl.DateTimeFormat`, `localeCompare`).

## 4. Concise Step-by-Step Build Walkthrough

```mermaid
flowchart LR
    M1["1. Setup Vite + Tailwind v4"]
    M2["2. Feature Components"]
    M3["3. Dynamic Greeting & Date"]
    M4["4. Controlled Form & Validation"]
    M5["5. URL Meta & Grid Cards"]
    M6["6. Per-Card Reveal"]
    M7["7. Search & Not Found"]
    M8["8. Sort By Control"]

    M1 --> M2 --> M3 --> M4 --> M5 --> M6 --> M7 --> M8
```

1. **Starter & Tailwind setup:** Cloned [`rnext`](./rnext) (`assignment-2-batch-4`), scaffolded [`vault-manager`](./vault-manager) with Vite 8 + React 19, installed `tailwindcss` + `@tailwindcss/vite`, and replaced default Vite CSS in [`src/index.css`](./vault-manager/src/index.css) with `@import "tailwindcss";`.
2. **Feature-based decomposition:** Split [`rnext/index.html`](./rnext/index.html) into `layout/` and `bookmarks/` components plus [`initialBookmarks.js`](./vault-manager/src/data/initialBookmarks.js), preserving starter Tailwind classes and favicon (`/logo.svg`).
3. **Dynamic greeting & date:** Added [`dateTime.js`](./vault-manager/src/utils/dateTime.js) to map local hours to `Morning` / `Noon` / `Evening` / `Night` and format `Day, Month, Date` in [`Header.jsx`](./vault-manager/src/components/layout/Header.jsx).
4. **Form validation & domain logic:** Built controlled inputs with `noValidate`, field-level error rendering, `Clear` reset, and [`bookmarkMeta.js`](./vault-manager/src/utils/bookmarkMeta.js) to derive site Name, 2-character badge, and clean display hostname from any URL.
5. **Reveal, Search & Sort:** Added local password visibility toggling in [`BookmarkCard.jsx`](./vault-manager/src/components/bookmarks/BookmarkCard.jsx), live case-insensitive Name/URL filtering with [`EmptyState.jsx`](./vault-manager/src/components/bookmarks/EmptyState.jsx), and an interactive 4-option `Sort by` dropdown in [`BookmarkToolbar.jsx`](./vault-manager/src/components/bookmarks/BookmarkToolbar.jsx).

## 5. Real Debugging Traps & Engineering Lessons

```mermaid
flowchart TD
    subgraph Traps["Traps & Pitfalls"]
        T1["Vite boilerplate left in src/index.css"]
        T2["initialBookmarks.js placed outside src/data/"]
        T3["Browser native URL popup hides field errors"]
        T4["backdrop-blur hides dropdown behind grid"]
    end
    subgraph Fixes["Exact Fixes"]
        F1["Replace index.css with @import 'tailwindcss'"]
        F2["Move file to src/data/initialBookmarks.js"]
        F3["Add noValidate + React validateBookmarkForm"]
        F4["Add relative z-20 on toolbar section"]
    end
    T1 --> F1
    T2 --> F2
    T3 --> F3
    T4 --> F4
```

> [!WARNING]
> Never call `.sort()` directly on `bookmarks` or an uncopied `filteredBookmarks` reference — `Array.prototype.sort()` mutates in place and corrupts React state ordering. Always copy first (`[...bookmarks].sort(...)`).

| Trap / Common Pitfall | Root Cause | Exact Fix |
| --- | --- | --- |
| **Real trap:** Tailwind dark background did not render in Step 1 | Default 111-line Vite CSS remained in `src/index.css` without `@import "tailwindcss";` | Replaced [`src/index.css`](./vault-manager/src/index.css) with `@import "tailwindcss";` and removed `./App.css` import |
| **Real trap:** Vite `import-analysis` error on `./data/initialBookmarks` in Step 2 | File was saved at `src/initialBookmarks.js` instead of `src/data/` | Moved file to [`src/data/initialBookmarks.js`](./vault-manager/src/data/initialBookmarks.js) to match `App.jsx` import |
| **Common pitfall:** Browser tooltip blocks custom URL validation | `<input type="url">` triggers native HTML5 validation before `onSubmit` | Added `noValidate` to `<form>` in [`BookmarkForm.jsx`](./vault-manager/src/components/bookmarks/BookmarkForm.jsx) |
| **Common pitfall:** `Clear` with `type="reset"` fails to clear React inputs | Native HTML reset mutates DOM only, not `useState` | Used `type="button"` with `handleClear` resetting `formData` and `errors` |
| **Common pitfall:** `Sort by` menu renders behind bookmark cards | `backdrop-blur` on toolbar `<section>` creates a stacking context | Added `relative z-20` on `<section>` and `z-30` on the menu in [`BookmarkToolbar.jsx`](./vault-manager/src/components/bookmarks/BookmarkToolbar.jsx) |

## 6. Verification & Requirements Scorecard

| Requirement | Status | Proof in Codebase |
| --- | --- | --- |
| Vite + React + Tailwind CSS only (no third-party libs) | ✅ Done | [`vault-manager/package.json`](./vault-manager/package.json) |
| Feature-based component architecture preserving template design | ✅ Done | [`src/components/layout/`](./vault-manager/src/components/layout), [`src/components/bookmarks/`](./vault-manager/src/components/bookmarks) |
| Dynamic time-of-day greeting (`Morning`/`Noon`/`Evening`/`Night`) & `Day, Month, Date` | ✅ Done | [`dateTime.js`](./vault-manager/src/utils/dateTime.js), [`Header.jsx`](./vault-manager/src/components/layout/Header.jsx) |
| Controlled form, blank check, URL validation, password >= 6, field-level errors, Clear | ✅ Done | [`validateBookmark.js`](./vault-manager/src/utils/validateBookmark.js), [`BookmarkForm.jsx`](./vault-manager/src/components/bookmarks/BookmarkForm.jsx) |
| Grid cards with URL-derived Name, Category, URL, Username, Password & colored 2-char badge | ✅ Done | [`bookmarkMeta.js`](./vault-manager/src/utils/bookmarkMeta.js), [`BookmarkCard.jsx`](./vault-manager/src/components/bookmarks/BookmarkCard.jsx) |
| Masked password by default with repeatable independent per-card Reveal toggle | ✅ Done | [`BookmarkCard.jsx`](./vault-manager/src/components/bookmarks/BookmarkCard.jsx) |
| Live Name + URL search, full restore on clear & themed `"Not Found"` empty state | ✅ Done | [`App.jsx`](./vault-manager/src/App.jsx), [`EmptyState.jsx`](./vault-manager/src/components/bookmarks/EmptyState.jsx) |
| Interactive `Sort by` dropdown for Date & Name (Ascending & Descending) | ✅ Done | [`sortBookmarks.js`](./vault-manager/src/utils/sortBookmarks.js), [`BookmarkToolbar.jsx`](./vault-manager/src/components/bookmarks/BookmarkToolbar.jsx) |
| Rewritten README with project name, screenshot & features | ✅ Done | [`./README.md`](./README.md), [`./screenshot.png`](./screenshot.png) |

> [!NOTE]
> **Build provenance:** LWS RNext — Assignment 2 (`VaultManager`) | Audit date: `2026-12-09` | Audited app folder: `./vault-manager` | Verified with `npm run lint`, `npm run build`, and PowerShell 5.1 link/Mermaid/version checks.
