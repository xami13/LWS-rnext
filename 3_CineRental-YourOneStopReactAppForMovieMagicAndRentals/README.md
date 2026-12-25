# CineRental (React)

![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4.21-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Toastify](https://img.shields.io/badge/React_Toastify-9.1.3-FF6B6B?style=flat-square&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-8.56.0-4B32C3?style=flat-square&logo=eslint&logoColor=white)

A client-side movie catalog and rental cart built with React 18, Vite 5, Tailwind CSS v3, and React Toastify, featuring `useReducer` + Context state management, modal previews, and dark/light theme toggling.

## Features

- Browse a 5-movie catalog with dynamically resolved poster art, star ratings, genres, and rental prices.
- Open a movie details modal with full synopsis and a direct add-to-cart action.
- Add and remove rental cart items via `useReducer` + `MovieContext`, blocking duplicate entries with `react-toastify` alerts.
- Toggle dark and light themes globally via `ThemeContext`, syncing Tailwind `class`-based dark mode and toast styling.
- View the live item count badge in the header and manage selections in the `CartDetails` modal.

## Quick Start

Requires Node.js and npm. Run from this folder:

```bash
cd rnext
npm install
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`). Build for production with `npm run build`, preview the build with `npm run preview`, or lint with `npm run lint`.

## 1. How It Works

`App.jsx` owns the two global states — `darkMode` (`useState(true)`) and the rental cart (`useReducer(cartReducer, initialState)`) — and exposes them through `ThemeContext` and `MovieContext` to avoid prop drilling (passing props through intermediate components). `Page.jsx` toggles the `.dark` class on its root wrapper, `MovieList.jsx` renders the static catalog from `movies.js`, and clicks in `MovieCard`, `MovieDetailsModal`, or `CartDetails` dispatch `ADD_TO_CART` / `REMOVE_FROM_CART` actions and trigger toast notifications.

```mermaid
flowchart TD
    Main["main.jsx (React Root)"] -->|"renders"| App["App.jsx (darkMode, cart state)"]
    App -->|"ThemeContext"| Page["Page.jsx (layout & .dark)"]
    App -->|"theme prop"| Toast["ToastContainer"]
    Page -->|"renders"| Header["Header.jsx (nav & cart toggle)"]
    Page -->|"renders"| MovieList["MovieList.jsx (catalog grid)"]
    Page -->|"renders"| Chrome["Sidebar & Footer"]
    Header -->|"showCart"| Cart["CartDetails.jsx (modal)"]
    MovieList -->|"movie x5"| Card["MovieCard.jsx"]
    Card -->|"value"| Rating["Rating.jsx (stars)"]
    Card -->|"selectedMovie"| Details["MovieDetailsModal.jsx"]
    Header -.->|"setDarkMode"| App
    Card -.->|"ADD_TO_CART"| App
    Details -.->|"onCartAdd"| Card
    Cart -.->|"REMOVE_FROM_CART"| App
```

## 2. Project Structure

```text
3_CineRental-YourOneStopReactAppForMovieMagicAndRentals/
├── README.md                          # This guide
├── requirement_analysis/              # Design diagrams (PNG)
└── rnext/                             # Runnable Vite + React app
    ├── index.html                     # HTML shell with #root mount point
    ├── package.json                   # Dependencies and npm scripts
    ├── vite.config.js                 # Vite + React plugin config
    ├── tailwind.config.js             # Tailwind v3 darkMode & theme config
    ├── postcss.config.js              # PostCSS (tailwindcss + autoprefixer)
    ├── .eslintrc.cjs                  # ESLint config (React 18.2 rules)
    ├── html_template/                 # Standalone starter template (unused by app)
    ├── public/                        # Static icon (vite.svg)
    └── src/
        ├── main.jsx                   # Entry point; mounts <App /> in StrictMode
        ├── index.css                  # Tailwind v3 directives & .dark base rule
        ├── App.jsx                    # Global state, Context providers, ToastContainer
        ├── Page.jsx                   # Theme wrapper + Header/Sidebar/MovieList/Footer
        ├── Header.jsx                 # Logo, bell, theme toggle, cart badge & modal
        ├── Sidebar.jsx                # Static category navigation links
        ├── Footer.jsx                 # Copyright bar
        ├── cine/
        │   ├── MovieList.jsx          # Responsive grid calling getAllMovies()
        │   ├── MovieCard.jsx          # Poster card, add-to-cart, modal trigger
        │   ├── MovieDetailsModal.jsx  # Movie synopsis modal with add-to-cart
        │   ├── CartDetails.jsx        # Cart modal with item list & remove action
        │   └── Rating.jsx             # Star rating icons from star.svg
        ├── context/index.js           # MovieContext & ThemeContext exports
        ├── data/movies.js             # Static 5-movie catalog (getAllMovies)
        ├── reducers/CartReducer.js    # initialState & cartReducer
        ├── utils/cine-utility.js      # getImgUrl() using import.meta.url
        └── assets/                    # SVGs, sidebar icons, movie cover images
```

Key files: [`App.jsx`](./rnext/src/App.jsx), [`Page.jsx`](./rnext/src/Page.jsx), [`Header.jsx`](./rnext/src/Header.jsx), [`MovieList.jsx`](./rnext/src/cine/MovieList.jsx), [`MovieCard.jsx`](./rnext/src/cine/MovieCard.jsx), [`MovieDetailsModal.jsx`](./rnext/src/cine/MovieDetailsModal.jsx), [`CartDetails.jsx`](./rnext/src/cine/CartDetails.jsx), [`CartReducer.js`](./rnext/src/reducers/CartReducer.js), [`context/index.js`](./rnext/src/context/index.js), [`cine-utility.js`](./rnext/src/utils/cine-utility.js), [`movies.js`](./rnext/src/data/movies.js), [`tailwind.config.js`](./rnext/tailwind.config.js), [`vite.config.js`](./rnext/vite.config.js).

## 3. Architecture & Key Decisions

1. **Dual React Contexts in [`App.jsx`](./rnext/src/App.jsx#L9-L21):** [`ThemeContext`](./rnext/src/context/index.js) (`darkMode`, `setDarkMode`) and [`MovieContext`](./rnext/src/context/index.js) (`state`, `dispatch`) wrap `<Page />` and `<ToastContainer />` so every consumer reads shared state directly and toast themes match `darkMode` (`"dark"` / `"light"`).
2. **Reducer-driven cart state ([`CartReducer.js`](./rnext/src/reducers/CartReducer.js#L5-L19)):** `cartReducer` manages `cartData` immutably with `ADD_TO_CART` and `REMOVE_FROM_CART`, while duplicate detection lives in [`MovieCard.handleAddToCart`](./rnext/src/cine/MovieCard.jsx#L18-L37) before dispatching:

   ```js
   case "ADD_TO_CART":
     return { cartData: [...state.cartData, action.payload] };
   case "REMOVE_FROM_CART":
     return { ...state, cartData: state.cartData.filter(x => x.id != action.payload.id) };
   ```

3. **Local modal state & click isolation:** [`MovieCard.jsx`](./rnext/src/cine/MovieCard.jsx) owns `showModal`/`selectedMovie` for [`MovieDetailsModal.jsx`](./rnext/src/cine/MovieDetailsModal.jsx) and calls `event.stopPropagation()` on its Add to Cart button so clicks do not bubble up (travel to parent handlers) and open the modal. [`Header.jsx`](./rnext/src/Header.jsx) owns `showCart` for [`CartDetails.jsx`](./rnext/src/cine/CartDetails.jsx).
4. **Dynamic cover URLs via Vite `import.meta.url` ([`cine-utility.js`](./rnext/src/utils/cine-utility.js#L1-L5)):** `getImgUrl(name)` resolves cover filenames from [`movies.js`](./rnext/src/data/movies.js) with `new URL("../assets/movie-covers/" + name, import.meta.url).href` (using a template literal in source) so Vite bundles local assets properly.
5. **Tailwind v3 class-based dark mode:** [`tailwind.config.js`](./rnext/tailwind.config.js) sets `darkMode: "class"` and custom `primary: "#00D991"`. [`Page.jsx`](./rnext/src/Page.jsx) toggles `.dark` on its root `<div>`, styled by `.dark { @apply bg-[#171923] text-white }` in [`index.css`](./rnext/src/index.css).

```mermaid
sequenceDiagram
    participant User
    participant Card as MovieCard
    participant Ctx as MovieContext / Reducer
    participant Toast as ToastContainer
    participant Cart as CartDetails

    User->>Card: Click Add to Cart
    Card->>Card: event.stopPropagation() and find existing id
    alt Not in cart
        Card->>Ctx: dispatch ADD_TO_CART with movie copy
        Ctx-->>Card: Updated cartData
        Card->>Toast: toast.success(added message)
    else Already in cart
        Card->>Toast: toast.error(duplicate warning)
    end
    User->>Cart: Click Remove on item
    Cart->>Ctx: dispatch REMOVE_FROM_CART with item
    Ctx-->>Cart: Filtered cartData
    Cart->>Toast: toast.success(removed message)
```

## 4. Known Issues & Engineering Notes

| Area | Tag | Observation | Impact / Fix |
| --- | --- | --- | --- |
| [`MovieCard.jsx`](./rnext/src/cine/MovieCard.jsx#L69), [`MovieDetailsModal.jsx`](./rnext/src/cine/MovieDetailsModal.jsx#L36) | **Code issue** | `<img src="./assets/tag.svg" alt="" />` points to a runtime path, but the file lives at `src/assets/tag.svg` (not `public/assets/`). | Broken tag icon in dev/build. Fix: `import Tag from "../assets/tag.svg"` and pass `src={Tag}`. |
| [`Header.jsx`](./rnext/src/Header.jsx#L47-L62) | **Code issue** | Cart count badge uses `absolute top-[-12px] left-[28px]`, but its parent `<a>` lacks `relative`. | Badge anchors to the nearest positioned ancestor instead of the cart icon. Fix: add `relative` to the `<a>`. |
| [`MovieDetailsModal.jsx`](./rnext/src/cine/MovieDetailsModal.jsx#L23) | **Code issue** | Stray `"A"` prefix in `A{movie.genre}` renders `"AComedy/Drama"`, etc. | Visible typo in modal header. Fix: remove the leading `A`. |
| [`Header.jsx`](./rnext/src/Header.jsx#L40-L44), [`MovieDetailsModal.jsx`](./rnext/src/cine/MovieDetailsModal.jsx#L32-L44), [`CartDetails.jsx`](./rnext/src/cine/CartDetails.jsx#L82-L87) | **Code issue** | `<a href="#">` controls omit `e.preventDefault()`. | Appends `#` to the URL and may jump scroll position. Fix: use `<button type="button">` or call `e.preventDefault()`. |
| [`CartReducer.js`](./rnext/src/reducers/CartReducer.js#L14), [`Header.jsx`](./rnext/src/Header.jsx#L15), [`MovieCard.jsx`](./rnext/src/cine/MovieCard.jsx#L20) | **Code issue** | `REMOVE_FROM_CART` uses loose inequality (`!=`), and two `console.log(state.cartData)` calls remain. | Minor lint/cleanliness risk. Fix: switch to `!==` and remove debug logs. |
| [`movies.js`](./rnext/src/data/movies.js#L40-L46) | **Code issue** | *Iron Man* has the *Trolls Band Together* synopsis, and `crypto.randomUUID()` runs on every module load. | Wrong plot text; IDs regenerate on reload. Fix: replace synopsis and use static IDs before adding persistence. |
| [`Sidebar.jsx`](./rnext/src/Sidebar.jsx), [`Header.jsx`](./rnext/src/Header.jsx#L32-L38), [`CartDetails.jsx`](./rnext/src/cine/CartDetails.jsx#L74-L81) | **Design note** | Sidebar filters, notification bell, and Checkout link have no click handlers; cart state is in-memory only. | Static UI shells; add handlers and `localStorage` if extending functionality. |
| [`vite.config.js`](./rnext/vite.config.js#L7-L11), [`html_template/`](./rnext/html_template) | **Config note** | `server.fs.strict` is `false`, and `html_template/` is a standalone starter template unused by the React app. | Dev server exposes broader FS paths; `html_template/` has no runtime effect on `src/`. |

## 5. Scripts & Verification

Exact scripts from [`rnext/package.json`](./rnext/package.json):

| Command | Runs | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Start local development server with HMR (hot reload). |
| `npm run build` | `vite build` | Bundle production assets into `dist/`. |
| `npm run lint` | `eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0` | Lint JS/JSX files with zero warnings allowed via [`.eslintrc.cjs`](./rnext/.eslintrc.cjs). |
| `npm run preview` | `vite preview` | Serve the production `dist/` bundle locally. |

> [!NOTE]
> **Provenance:** `3_CineRental-YourOneStopReactAppForMovieMagicAndRentals` · Audited `2026-12-26` · App folder: `./rnext` · Checks: static inspection + PowerShell README link/Mermaid/version audit (no `npm run build` or `npm run lint` executed in this audit).
