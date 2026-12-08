# Requirements — Tasker (React Task Management)

> Client-side React task manager for creating, listing, debounced searching, categorizing (`tag`, `priority`, `owner`), favoriting, status tracking/updating, editing, and single/bulk deleting tasks.

---

## 1. Scope & Feature Map

| Tier | Scope |
| --- | --- |
| **Must** | Create (`title`, `description`, `tags`, `dueDate`, `priority`, `owner`), List + empty states, 300ms debounced search, Filter by `tag`/`priority`/`owner`, Favorite toggle, Status tracking & inline update (`To Do`/`In Progress`/`Done`), Edit modal, Delete 1 or multiple tasks w/ confirmation |
| **Should** | Group view (`Tag`/`Priority`/`Owner`), `Favorites Only` & `Status` filters, clickable tag pills, overdue badge, `Delete All`, searching indicator, sample seed tasks |
| **Could / Out** | **Could:** `localStorage` persistence, sorting, toasts. **Out:** auth, backend API, real-time collab, attachments, subtasks, drag-and-drop |

```mermaid
flowchart LR
    Root["Tasker"] --> C["Create Task"]
    Root --> L["List Tasks"]
    Root --> S["Debounced Search"]
    Root --> Cat["Categorize"]
    Root --> F["Favorites"]
    Root --> St["Track & Update Status"]
    Root --> E["Edit Task"]
    Root --> D["Delete 1+ Tasks"]

    C --> C1["title, desc, tags, dueDate, priority, owner"]
    L --> L1["Table / Cards + Empty States"]
    S --> S1["300ms Debounce + Multi-Keyword"]
    Cat --> Cat1["Filter & Group: Tag, Priority, Owner"]
    F --> F1["Star Toggle + Favorites Filter"]
    St --> St1["To Do / In Progress / Done + Stats"]
    E --> E1["Pre-filled Modal + Safe Cancel"]
    D --> D1["Single, Bulk Selected, Delete All"]
```

---

## 2. Functional Requirements

| ID | Feature | Requirement | Priority |
| --- | --- | --- | --- |
| **FR-01** | Create | Open modal to enter `title`, `description`, `tags` (comma-separated/chips), `dueDate` (`YYYY-MM-DD`), `priority` (`High`/`Medium`/`Low`), `owner`. | Must |
| **FR-02** | Validate | Trim fields, normalize/deduplicate `tags` (case-insensitive, ≥1 tag), block submit w/ inline errors; auto-set `id`, `status="todo"`, `isFavorite=false`, timestamps. | Must |
| **FR-03** | List | Render checkbox, star, title, description, tag pills, due date, priority badge, owner, inline status, `Edit`/`Delete`; show sample seed tasks on first load (`Should`). | Must |
| **FR-04** | Empty States | Distinguish **0 total tasks** (`Add Task` CTA) vs **0 filter/search matches** (`Reset Filters` CTA). | Must |
| **FR-05** | Search | Debounce keyword filtering by **300ms** (`useDebounce` w/ timer cleanup); immediate input feedback; clear (`×`/`Esc`) resets immediately (`Should`). | Must |
| **FR-06** | Match Logic | Case-insensitive search across `title`, `description`, `tags`, `owner`; space-separated tokens match via logical AND across tokens / OR across fields. | Must |
| **FR-07** | Categorize | Dynamic filters for **Tag**, **Priority**, **Owner** (plus clickable tag pills) combined via AND + `Reset Filters` & visible/total count. | Must |
| **FR-08** | Grouping | `Group By` view (`None`, `Tag`, `Priority` High→Med→Low, `Owner` A→Z) with per-group counts. | Should |
| **FR-09** | Favorite | One-click star toggle (`aria-pressed`) updating `isFavorite` immutably; optional `Favorites Only` filter (`Should`). | Must |
| **FR-10** | Status | Inline `<select>` + Edit modal updates across `To Do`, `In Progress`, `Done`; live summary bar (`Total`, per-status counts, completion `%`); `Overdue` badge if `dueDate < today && status !== "done"` (`Should`). | Must |
| **FR-11** | Edit | Reuse `TaskModal` pre-filled with task data; immutable update preserving `id`, `isFavorite`, `createdAt`; `Cancel`/`Esc`/backdrop discards changes. | Must |
| **FR-12** | Delete 1+ | Single row `Delete`, row checkboxes + `Select All (Visible)` (`indeterminate` state), contextual `Delete Selected (N)`, `Delete All` (`Should`), all gated by `ConfirmDialog`. | Must |

---

## 3. Data Model & Contracts

### 3.1 Domain Entities

```mermaid
erDiagram
    TASK {
        string id PK
        string title
        string description
        date dueDate
        enum priority "High, Medium, Low"
        string owner
        enum status "todo, in-progress, done"
        boolean isFavorite
        datetime createdAt
        datetime updatedAt
    }
    TAG {
        string name PK
    }
    TASK_FILTERS {
        string tag
        string priority
        string owner
        string status
        boolean favoritesOnly
        string groupBy
    }
    SELECTION {
        string taskId FK
    }

    TASK }o--|{ TAG : "has 1..N normalized tags"
    TASK_FILTERS ||--o{ TASK : "filters & groups"
    SELECTION |o--|| TASK : "marks for bulk delete"
```

### 3.2 State, Hook & Selector Contracts

```mermaid
classDiagram
    class TaskBoardState {
        +Task[] tasks
        +string searchInput
        +TaskFilters filters
        +GroupBy groupBy
        +Set~string~ selectedIds
        +boolean isModalOpen
        +Task taskToEdit
        +ConfirmAction confirmAction
    }
    class UseDebounce {
        +useDebounce(value, delayMs) value
    }
    class TaskSelectors {
        +filterTasks(tasks, filters, query) Task[]
        +groupTasks(tasks, groupBy) TaskGroup[]
        +computeStatusStats(tasks) StatusStats
        +extractFacetOptions(tasks) FacetOptions
        +isTaskOverdue(task, todayIso) boolean
    }
    class TaskReducers {
        +createTask(values) Task[]
        +updateTask(id, values) Task[]
        +toggleFavorite(id) Task[]
        +updateStatus(id, status) Task[]
        +deleteTasks(ids) Task[]
    }

    TaskBoardState --> UseDebounce : debounces searchInput
    TaskBoardState --> TaskSelectors : derives view state
    TaskBoardState --> TaskReducers : immutable CRUD
```

---

## 4. Component Architecture

```mermaid
flowchart TD
    Root["TaskBoard (Single Source of Truth)"]
    Hook["useDebounce (300ms)"]
    Sel["taskSelectors (Derived State)"]
    Stats["StatusSummaryBar"]
    Bar["TaskToolbar (Search + Add + Bulk/All Del)"]
    Cat["CategoryFilterBar (Tag, Priority, Owner, Status, Fav, Group)"]
    List["TaskList (Select-All + Flat/Groups + Empty States)"]
    Row["TaskRow / TaskCard"]
    Modal["TaskModal (Create / Edit)"]
    Dlg["ConfirmDialog"]

    Root -- "searchInput" --> Hook
    Hook -. "debouncedQuery" .-> Root
    Root -- "tasks, filters, query, groupBy" --> Sel
    Sel -. "visibleTasks, groups, stats, facets" .-> Root

    Root --> Stats
    Root --> Bar
    Root --> Cat
    Root --> List
    List --> Row
    Root --> Modal
    Root --> Dlg

    Bar -. "search, add, bulkDel, delAll" .-> Root
    Cat -. "filter, groupBy, reset" .-> Root
    Row -. "select, fav, status, tag, edit, del" .-> Root
    Modal -. "save, close" .-> Root
    Dlg -. "confirm, cancel" .-> Root
```

---

## 5. Core Feature Flows

### 5.1 Create & Edit Task

```mermaid
sequenceDiagram
    actor User
    participant Board as TaskBoard
    participant Modal as TaskModal
    participant Val as Validator

    User->>Board: Click "Add Task" or row "Edit"
    Board->>Modal: Open (taskToEdit = null or Task)
    User->>Modal: Edit fields & click Save
    Modal->>Val: Validate & normalize tags
    alt Invalid fields
        Val-->>Modal: Field errors
        Modal-->>User: Show inline errors
    else Valid
        Val-->>Modal: Normalized payload
        Modal->>Board: onSave(payload)
        Board->>Board: Immutable prepend (create) or map by id (edit)
        Board->>Modal: Close & reset draft
    end
    opt User clicks Cancel / Esc / Backdrop
        User->>Modal: Dismiss
        Modal->>Board: Close without mutating tasks
    end
```

### 5.2 Debounced Keyword Search

```mermaid
sequenceDiagram
    actor User
    participant Input as SearchInput
    participant Hook as useDebounce (300ms)
    participant Sel as filterTasks
    participant List as TaskList

    User->>Input: Type "r"
    Input->>Hook: searchInput = "r" (start 300ms timer)
    User->>Input: Type "ea" within 120ms
    Input->>Hook: searchInput = "rea" (clearTimeout + restart 300ms)
    Note over Input,Hook: UI updates immediately; isDebouncing = true
    Hook-->>Sel: After 300ms pause -> debouncedQuery = "rea"
    Sel-->>List: Render multi-field / multi-keyword matches
    alt User clicks Clear (x) or presses Esc
        User->>Input: Clear
        Input->>Sel: Reset query immediately (no delay)
        Sel-->>List: Restore unfiltered tasks
    end
```

### 5.3 Categorization, Filtering & Grouping Pipeline

```mermaid
flowchart LR
    T["tasks[]"] --> F1["Tag Filter"]
    F1 --> F2["Priority Filter"]
    F2 --> F3["Owner Filter"]
    F3 --> F4["Status & Favorites Filters"]
    F4 --> F5["Debounced Keyword Search"]
    F5 --> V{"visibleTasks.length"}

    V -- "0 & tasks == 0" --> E1["Empty Workspace CTA"]
    V -- "0 & tasks > 0" --> E2["No Matches + Reset Filters"]
    V -- "> 0" --> G{"groupBy"}

    G -- "none" --> Flat["Flat Task List"]
    G -- "priority" --> GP["High -> Medium -> Low"]
    G -- "owner" --> GO["Owner A -> Z"]
    G -- "tag" --> GT["Tag A -> Z (multi-tag tasks in each group)"]
```

### 5.4 Status Lifecycle & Overdue Rule

```mermaid
stateDiagram-v2
    state "To Do (default)" as ToDo
    state "In Progress" as InProgress
    state "Done (never overdue)" as Done

    [*] --> ToDo : Create task
    ToDo --> InProgress : Inline / Edit
    InProgress --> Done : Inline / Edit
    ToDo --> Done : Inline / Edit
    Done --> InProgress : Reopen
    Done --> ToDo : Reopen
    InProgress --> ToDo : Move back

    note right of ToDo
        Overdue badge shown when
        dueDate is before todayIso
    end note
```

### 5.5 Favorite Toggle & Filter State

```mermaid
stateDiagram-v2
    state "Not Favorite (outlined star)" as Off
    state "Favorite (filled star)" as On

    [*] --> Off : Create task
    Off --> On : Click star (aria-pressed=true)
    On --> Off : Click star (aria-pressed=false)

    note right of Off
        If Favorites Only filter is active,
        un-starring removes task from view
        without deleting it
    end note
```

### 5.6 Single, Multi-Select & Delete-All Flow

```mermaid
flowchart TD
    A{"Delete Trigger"}
    A -- "Row Delete" --> C1["ConfirmDialog (task title)"]
    A -- "Checkboxes + Delete Selected (N)" --> S["Scope to visibleSelectedIds only"]
    S --> C2["ConfirmDialog (N visible tasks)"]
    A -- "Delete All" --> C3["ConfirmDialog (total count)"]

    C1 --> D{"Confirmed?"}
    C2 --> D
    C3 --> D

    D -- "Cancel / Esc" --> Keep["No state change"]
    D -- "Delete" --> Rm["Immutable filter out IDs"]
    Rm --> Clean["Clear deleted IDs from selectedIds + reset orphaned Tag/Owner filters"]
    Clean --> Stats["Recompute stats, facets & empty state"]
```

---

## 6. UI Layout & Responsive Structure

```mermaid
flowchart TD
    subgraph Workspace["Tasker Workspace (Desktop ≥ 1024px Table, Mobile under 1024px Cards)"]
        Header["Header: Brand + Add Task CTA"]
        Summary["StatusSummaryBar: Total, To Do, In Progress, Done, Progress %"]
        Toolbar["TaskToolbar: Debounced Search (x), Delete Selected (N), Delete All"]
        Filters["CategoryFilterBar: Tag, Priority, Owner, Status, Favorites, Group By, Reset"]
        Body["TaskList: Select-All Header -> TaskRow/TaskCard (Checkbox, Star, Info, Tags, Due, Priority, Owner, Status, Actions)"]

        Header --> Summary --> Toolbar --> Filters --> Body
    end

    subgraph Overlays["Accessible Modals (Esc / Focus Trap)"]
        M1["TaskModal (Create / Edit)"]
        M2["ConfirmDialog (Delete)"]
    end

    Header -. "Add" .-> M1
    Body -. "Edit" .-> M1
    Toolbar -. "Bulk / All" .-> M2
    Body -. "Single Del" .-> M2
```

---

## 7. NFRs, Edge Cases & Test Matrix

### 7.1 Non-Functional Requirements

| ID | Category | Target |
| --- | --- | --- |
| **NFR-01** | Immutability | Zero in-place state mutations; single source of truth; derived views/stats computed during render. |
| **NFR-02** | Performance | 1 filter pass per 300ms typing burst; <16ms update for 500 tasks; cleanup timers on unmount. |
| **NFR-03** | Accessibility | Semantic controls, `:focus-visible`, `aria-pressed`, `aria-live="polite"`, keyboard-only usable, WCAG 2.1 AA contrast. |
| **NFR-04** | Responsiveness | Zero horizontal overflow (`375px`–`1280px+`); table on desktop, stacked cards on mobile (≥44px tap targets). |
| **NFR-05** | Resilience | Unique `key={task.id}` (composite key in tag groups); `try/catch` around optional `localStorage`. |

### 7.2 Key Edge Cases

| ID | Case | Expected Behavior |
| --- | --- | --- |
| **EC-01** | Rapid typing | Intermediate timers cancelled; filters once 300ms after last keystroke. |
| **EC-02** | Messy tags (`" UI, ui, , UX "`) | Normalized to `["UI", "UX"]`; case-insensitive dedupe keeping first casing. |
| **EC-03** | Multi-tag grouping | Task renders in each matching tag group using `` `${tag}-${task.id}` ``; edits sync everywhere. |
| **EC-04** | Timezone-safe overdue | Compare local `YYYY-MM-DD` strings; `Done` tasks are never flagged overdue. |
| **EC-05** | Selection under active filter | `Select All` & `Delete Selected` act **only** on `visibleSelectedIds` (never hidden tasks). |
| **EC-06** | Orphaned Tag/Owner filter | Deleting/editing last task with active Tag/Owner auto-resets that filter to `All`. |
| **EC-07** | Duplicate titles | Allowed; identity is immutable `id`, never `title`. |
| **EC-08** | Modal dismiss (`Cancel`/`Esc`) | Discards draft edits; restores focus to trigger. |

### 7.3 Test Traceability Matrix

| ID | Covers | Action | Expected Result |
| --- | --- | --- | --- |
| **TC-01** | FR-01, FR-02, EC-02 | Submit empty form, then valid form w/ `" UI, ui, UX "` | Empty blocked w/ inline errors; valid creates task (`To Do`, `isFavorite=false`, `["UI", "UX"]`). |
| **TC-02** | FR-03, FR-10 | Load initial workspace | Tasks render w/ accurate summary counts & completion `%`. |
| **TC-03** | FR-05, FR-06, EC-01 | Rapidly type `"amina oauth"`, wait 300ms, click `×` | Filters once after 300ms across fields; `×` restores immediately. |
| **TC-04** | FR-04 | Search unmatched keyword | Shows `"No matching tasks"` + `Reset Filters` (not empty workspace CTA). |
| **TC-05** | FR-07, FR-08, EC-03 | Filter by Tag+Priority+Owner; toggle `Group By` | AND-filtered results; groups ordered `High→Med→Low` / `A→Z` w/ counts. |
| **TC-06** | FR-09 | Star task → enable `Favorites Only` → un-star | Isolates starred tasks; un-starring removes from filtered view only. |
| **TC-07** | FR-10, EC-04 | Change overdue `To Do` task → `In Progress` → `Done` | Stats & `%` update live; `Overdue` clears on `Done`. |
| **TC-08** | FR-11, EC-08 | Open `Edit` → press `Esc`; reopen → save new owner | `Esc` discards; save updates immutably keeping `id` & `isFavorite`. |
| **TC-09** | FR-12, EC-05, EC-06 | Filter, select 2 visible tasks (check indeterminate), bulk delete | Deletes only confirmed 2 visible tasks; clears selection & orphan filters. |
| **TC-10** | FR-04, FR-12, NFR-03/04 | `Delete All` confirm; test keyboard-only & `375px`/`1280px` | 0 tasks (`0%`), empty workspace CTA; keyboard & responsive layouts work cleanly. |
