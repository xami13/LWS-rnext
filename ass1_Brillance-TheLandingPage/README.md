# Brillance Landing Page — React + Vite + Tailwind CSS v4 Engineering Guide

![React 19](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat-square&logo=react&logoColor=black) ![Vite 8](https://img.shields.io/badge/Vite-8.4.0-646CFF?style=flat-square&logo=vite&logoColor=white) ![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3.5-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![ESLint Clean](https://img.shields.io/badge/ESLint-0_Errors-4B32C3?style=flat-square&logo=eslint&logoColor=white) ![Pixel Perfect](https://img.shields.io/badge/Design-Pixel_Perfect-2EA043?style=flat-square)

> **Concise software-design guide and visual build walkthrough** for **Assignment 1 (Brillance — Effortless Custom Contract Billing)** from *Learn with Sumit — Reactive Accelerator (Batch 4)*.

Think of taking a **1,047-line glued-together dollhouse** ([`rnext/index.html`](./rnext/index.html)) and rebuilding it as a **snap-together LEGO system** ([`brillance/`](./brillance)) where every section, card, icon, and dataset is modular and reusable—while staying **100% pixel-identical** to the starter template.

This guide blends four lenses:
- **Senior Software Design** — layered architecture, separation of concerns, CSS cascade layers, and Vite asset bundling.
- **Beginner Clarity (ELI5)** — one crisp analogy paired with the exact technical term.
- **The 80/20 Principle** — the vital 20% of React and Tailwind v4 concepts powering 80%+ of the build.
- **The Feynman Technique** — analogy -> exact concept -> visual diagram -> real pitfall.

---

## Workspace Layout at a Glance

| Directory | Purpose | Role |
| --- | --- | --- |
| [`./rnext/`](./rnext) | Original starter template (`Learn-with-Sumit/rnext`, branch `assignment-1-batch-4`: `index.html`, `README.md`, `assets/`) | Read-only visual baseline |
| [`./brillance/`](./brillance) | Freshly scaffolded **React 19 + Vite 8 + Tailwind CSS v4** application | Active production project |

---

## Table of Contents

- [Quick Start](#quick-start)
- [1. The 80/20 Cheat Sheet](#1-the-8020-cheat-sheet)
- [2. How the App Boots and Project Structure](#2-how-the-app-boots-and-project-structure)
- [3. Software Architecture and Design Decisions](#3-software-architecture-and-design-decisions)
- [4. Concise Step-by-Step Build Walkthrough](#4-concise-step-by-step-build-walkthrough)
- [5. Real Debugging Traps and Engineering Lessons](#5-real-debugging-traps-and-engineering-lessons)
- [6. Assignment Verification Scorecard](#6-assignment-verification-scorecard)

---

## Quick Start

```bash
cd brillance       # Enter the React app directory
npm install        # Install dependencies
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run lint       # Run ESLint static analysis
npm run build      # Build optimized production bundle into dist/
```

> [!TIP]
> For a pixel-perfect side-by-side audit, open [`rnext/index.html`](./rnext/index.html) and `http://localhost:5173` in adjacent tabs and compare at desktop (`1280px+`) and mobile (`375px`) widths.

---

## 1. The 80/20 Cheat Sheet

Just **5 core ideas** explain 80%+ of [`brillance/`](./brillance):

```mermaid
flowchart TD
    Root["Brillance React + Tailwind v4 App"]
    C1["1. Modular Components - Snap-together sections & UI bricks"]
    C2["2. Data Arrays + .map() + Props - Recipe cards fed into one mold"]
    C3["3. Dedicated SVG Components - Reusable named vector stamps"]
    C4["4. Tailwind CSS v4 Engine - Vite plugin + @theme + @layer base"]
    C5["5. Vite ES Asset Bundling - Hashed image imports + exact DOM hierarchy"]

    Root --> C1
    Root --> C2
    Root --> C3
    Root --> C4
    Root --> C5
    C2 -->|"stamps UI dynamically via props"| C1
    C3 -->|"passed as JSX icon props into"| C1
    C4 -->|"styles cleanly without cascade clashes"| C1
    C5 -->|"feeds hashed image URLs into"| C2
```

| # | Beginner Analogy (ELI5) | Exact Technical Term | Where It Lives in `./brillance/` |
| --- | --- | --- | --- |
| **1** | Splitting one giant poster into reusable LEGO bricks | **Component Decomposition & Composition** | 7 sections in [`src/components/`](./brillance/src/components) + 5 primitives in [`src/components/ui/`](./brillance/src/components/ui) |
| **2** | Separating ingredient lists from the cookie cutter | **Data-Driven Rendering (Arrays + `.map()` + Props)** | [`navigation.js`](./brillance/src/data/navigation.js), [`features.js`](./brillance/src/data/features.js), [`services.js`](./brillance/src/data/services.js), [`footer.js`](./brillance/src/data/footer.js) |
| **3** | Turning raw vector coordinates into named rubber stamps | **Dedicated SVG Icon Components** | 7 icon modules in [`src/components/icons/`](./brillance/src/components/icons) |
| **4** | A paint engine wired straight into Vite with priority layers | **Tailwind CSS v4 (`@tailwindcss/vite`, `@theme`, `@layer base`)** | [`vite.config.js`](./brillance/vite.config.js) + [`src/index.css`](./brillance/src/index.css) |
| **5** | Letting the factory pack and fingerprint every image | **Vite ES Module Asset Bundling** | `import workOrderImg from "../assets/images/services/work-order.png"` |

---

## 2. How the App Boots and Project Structure

### 2.1 Boot and Compilation Pipeline

```mermaid
flowchart LR
    Browser["Browser requests localhost:5173"]
    HTML["brillance/index.html (Meta, Google Fonts, /logo.svg, #root)"]
    Vite["Vite 8 Dev Server (@vitejs/plugin-react + @tailwindcss/vite)"]
    Main["src/main.jsx (createRoot + StrictMode)"]
    CSS["src/index.css (@import 'tailwindcss', @theme, @layer base)"]
    App["src/App.jsx (Outer #F7F5F3 Canvas + 7 Sections)"]
    Screen["Live Pixel-Perfect Brillance Landing Page"]

    Browser --> HTML
    HTML -->|"loads /src/main.jsx"| Vite
    Vite --> Main
    Main -->|"imports styles"| CSS
    CSS -->|"compiled natively by Oxide"| Vite
    Main -->|"mounts tree"| App
    Vite --> Screen
    App --> Screen
```

### 2.2 Project Folder and Module Dependency Map

```mermaid
flowchart LR
    subgraph Entry["Root & Static Entry"]
        IdxHTML["index.html"]
        ViteCfg["vite.config.js"]
        PubLogo["public/logo.svg"]
    end

    subgraph Src["src/ Application Layers"]
        MainJSX["main.jsx"]
        IdxCSS["index.css"]
        AppJSX["App.jsx"]
        Sections["components/ (7 Page Sections)"]
        UI["components/ui/ (5 Reusable Primitives)"]
        Icons["components/icons/ (7 SVG Components)"]
        Data["data/ (4 Data Modules)"]
        Assets["assets/images/ (7 Imported Service Images)"]
    end

    PubLogo -.->|"served directly at /logo.svg"| IdxHTML
    IdxHTML --> MainJSX
    ViteCfg -.->|"react() + tailwindcss()"| MainJSX
    MainJSX --> IdxCSS
    MainJSX --> AppJSX
    AppJSX --> Sections
    Sections --> UI
    Sections --> Icons
    Sections --> Data
    Data -->|"ES imports"| Assets
```

### 2.3 Tailwind CSS v3 vs. Tailwind CSS v4 Setup

| Aspect | Tailwind CSS v3 (Legacy, e.g. `proj1`) | Tailwind CSS v4 (Used in `brillance/`) |
| --- | --- | --- |
| **Packages** | `tailwindcss`, `postcss`, `autoprefixer` | `tailwindcss`, `@tailwindcss/vite` |
| **Config files** | `tailwind.config.js` + `postcss.config.js` | **None** — plugin registered in [`vite.config.js`](./brillance/vite.config.js) |
| **CSS entry** | `@tailwind base; @tailwind components; @tailwind utilities;` | Single line: `@import "tailwindcss";` |
| **Theme tokens** | `theme.extend.fontFamily` in JS | Native CSS `@theme { --font-sans: ...; --font-serif: ...; }` |
| **Content scan** | Manual `content` globs | Automatic source discovery |

### 2.4 Annotated File Map

```text
brillance/
├── index.html                           # Meta tags, Inter & Instrument Serif fonts, /logo.svg, #root
├── vite.config.js                       # Registers react() + tailwindcss() plugins
├── package.json                         # React 19.3.1, Vite 8.4.0, Tailwind CSS 4.3.5
├── public/
│   └── logo.svg                         # Static favicon copied from rnext/assets/logo.svg
└── src/
    ├── main.jsx                         # Mounts <App /> inside <StrictMode>
    ├── index.css                        # @import "tailwindcss", @theme fonts, @layer base resets
    ├── App.jsx                          # Cream canvas, 1060px container, guide lines, 7 sections
    ├── assets/images/                   # Copied starter images (7 ES-imported by data modules)
    ├── data/                            # 4 arrays of objects (zero JSX duplication)
    │   ├── navigation.js                # 3 Navbar links
    │   ├── features.js                  # 3 Hero-strip feature cards
    │   ├── services.js                  # 4 Services 2x2 bento cards + per-card layout classes
    │   └── footer.js                    # 3 Footer link columns (5 links each)
    └── components/
        ├── icons/                       # All 7 extracted <svg> components (1 file per SVG)
        │   ├── HeroPatternIcon.jsx
        │   ├── TestimonialsIcon.jsx
        │   ├── ServicesIcon.jsx
        │   ├── PricingIcon.jsx
        │   ├── TwitterIcon.jsx
        │   ├── LinkedInIcon.jsx
        │   └── GitHubIcon.jsx
        ├── ui/                          # 5 reusable UI primitives
        │   ├── SectionBadge.jsx         # Pill badge shared by Testimonials, Services, Pricing
        │   ├── SidePattern.jsx          # Left/right decorative gutter (Features, Services)
        │   ├── FeatureCard.jsx          # Stamped 3x via features.map()
        │   ├── ServiceCard.jsx          # Stamped 4x via services.map()
        │   └── FooterColumn.jsx         # Stamped 3x via footerColumns.map()
        ├── Navbar.jsx                   # Floating top pill bar
        ├── Hero.jsx                     # Instrument Serif headline, CTA, background SVG
        ├── Features.jsx                 # 3-card strip framed by SidePattern
        ├── Testimonials.jsx             # Social proof header + Jamie Marshall quote card
        ├── Services.jsx                 # Services header + 2x2 bento grid framed by SidePattern
        ├── Pricing.jsx                  # Plans & Pricing header (exact template scope)
        └── Footer.jsx                   # Brand column, 3 social icons, 3 FooterColumns
```

---

## 3. Software Architecture and Design Decisions

### 3.1 Monolith-to-Modular Refactoring Map

```mermaid
flowchart LR
    Mono["rnext/index.html (1,047-line Single HTML File)"]

    subgraph ReactApp["brillance/src/ (4 Clean Architectural Layers)"]
        L1["Layer 1: Data Modules (src/data/ - 4 files)"]
        L2["Layer 2: SVG Icon Components (src/components/icons/ - 7 files)"]
        L3["Layer 3: Reusable UI Primitives (src/components/ui/ - 5 files)"]
        L4["Layer 4: Section Components (src/components/ - 7 files + App.jsx)"]
    end

    Mono -->|"extract repeated text & image refs"| L1
    Mono -->|"extract every inline svg tag"| L2
    Mono -->|"extract card, badge, gutter & column patterns"| L3
    Mono -->|"split vertical page bands"| L4

    L1 -->|"props via .map()"| L3
    L2 -->|"JSX icon props"| L3
    L2 -->|"direct render"| L4
    L3 -->|"composed inside"| L4
```

### 3.2 Complete Component Tree and Unidirectional Data Flow

```mermaid
flowchart TD
    App["App.jsx (#F7F5F3 Canvas + 1060px Frame + Vertical Guide Lines)"]

    Nav["Navbar.jsx"]
    Hero["Hero.jsx"]
    Feat["Features.jsx"]
    Test["Testimonials.jsx"]
    Serv["Services.jsx"]
    Pric["Pricing.jsx"]
    Foot["Footer.jsx"]

    App --> Nav
    App --> Hero
    App --> Feat
    App --> Test
    App --> Serv
    App --> Pric
    App --> Foot

    DNav[("data/navigation.js")] -.->|"navLinks.map()"| Nav
    IHero["HeroPatternIcon"] --> Hero

    DFeat[("data/features.js")] -.->|"features.map() x3"| Feat
    Feat --> FCard["ui/FeatureCard"]
    Feat --> SP1["ui/SidePattern (x2)"]

    Test --> Badge1["ui/SectionBadge"]
    ITest["TestimonialsIcon"] -->|"icon prop"| Badge1

    DServ[("data/services.js")] -.->|"services.map() x4"| Serv
    Serv --> Badge2["ui/SectionBadge"]
    IServ["ServicesIcon"] -->|"icon prop"| Badge2
    Serv --> SCard["ui/ServiceCard"]
    Serv --> SP2["ui/SidePattern (x2)"]

    Pric --> Badge3["ui/SectionBadge"]
    IPric["PricingIcon"] -->|"icon prop"| Badge3

    DFoot[("data/footer.js")] -.->|"footerColumns.map() x3"| Foot
    Foot --> FCol["ui/FooterColumn"]
    Foot --> ITw["TwitterIcon"]
    Foot --> ILi["LinkedInIcon"]
    Foot --> IGh["GitHubIcon"]
```

### 3.3 Data-Driven Composition Sequence (`Services` Example)

```mermaid
sequenceDiagram
    participant Data as data/services.js
    participant Services as Services.jsx
    participant Badge as ui/SectionBadge
    participant Card as ui/ServiceCard
    participant Gutter as ui/SidePattern

    Services->>Data: Imports services array (4 objects + Vite image URLs)
    Services->>Badge: Renders with ServicesIcon prop & label="Services"
    Services->>Gutter: Renders left decorative border gutter
    loop For each item in services.map()
        Services->>Card: Passes title, description, image, alt, cardClass, imageClass
        Card-->>Services: Returns pixel-exact bento quadrant cell
    end
    Services->>Gutter: Renders right decorative border gutter
```

### 3.4 Vite Asset Bundling Strategy (`src/assets/` vs. `public/`)

```mermaid
flowchart LR
    subgraph SrcPath["ES-Imported Media (7 Service Images)"]
        ImgSrc["src/assets/images/services/*.png"]
        DataImp["ES import in features.js / services.js"]
        ViteHash["Vite Build validates & content-hashes file"]
        DistHash["dist/assets/work-order-YmJel4al.png"]
        ImgSrc --> DataImp --> ViteHash --> DistHash
    end

    subgraph PubPath["Static Root Asset (Favicon)"]
        LogoPub["public/logo.svg"]
        HTMLRef["index.html href='/logo.svg'"]
        DistRaw["dist/logo.svg (Unchanged URL)"]
        LogoPub --> HTMLRef --> DistRaw
    end
```

### 3.5 Five Key Design Decisions

1. **Data-Driven Layout Props (`cardClass`, `imageClass`)** — In [`services.js`](./brillance/src/data/services.js), each bento quadrant carries its own grid border classes (`cardClass`) and image height (`h-1/2` for Card 1, `h-full` for Cards 2–4), letting a single [`ServiceCard.jsx`](./brillance/src/components/ui/ServiceCard.jsx) stay branch-free.
2. **JSX Slot Composition (`SectionBadge`)** — Passing `<SectionBadge icon={<TestimonialsIcon />} label="Testimonials" />` eliminates ~100+ lines of repeated badge markup across Testimonials, Services, and Pricing.
3. **Exact DOM Parity (`App.jsx` Wrapper + `Hero.jsx` Fragment)** — Keeping the original `lg:pt-[216px]` inner wrapper inside [`App.jsx`](./brillance/src/App.jsx) prevents unwanted `lg:gap-[66px]` spacing between sections, and returning `<>...</>` from [`Hero.jsx`](./brillance/src/components/Hero.jsx) preserves `<HeroPatternIcon />`'s absolute positioning context.
4. **Split Asset Placement** — Imported images in `src/assets/` gain build-time checks and cache-busted hashes; [`public/logo.svg`](./brillance/public/logo.svg) stays at a stable `/logo.svg` URL for [`index.html`](./brillance/index.html).
5. **Strict Template Fidelity (`Pricing.jsx`)** — Because [`rnext/index.html`](./rnext/index.html) only includes the *Plans & Pricing* header block, [`Pricing.jsx`](./brillance/src/components/Pricing.jsx) implements that exact scope without inventing extra cards.

---

## 4. Concise Step-by-Step Build Walkthrough

```mermaid
flowchart TD
    S0["Step 0: Checkout assignment-1-batch-4 in rnext/"]
    S0Fix["Fix: Staged deletions blocked checkout -> git checkout -f"]
    S1["Step 1: Scaffold React 19 + Vite 8 in brillance/ & strip boilerplate"]
    S2["Step 2: Wire Tailwind CSS v4 (@tailwindcss/vite) + Smoke Test"]
    S3["Step 3: Audit 1,047-line HTML & create 4-layer src/ folders"]
    S3Fix["Fix: Misplaced icons/ui folder -> moved to src/components/ui"]
    S4["Step 4: Port meta, Google Fonts, /logo.svg, images & @layer base CSS"]
    S5["Step 5: Extract all 7 inline SVGs into src/components/icons/"]
    S5Fix["Fix: Restored accidental edit in rnext/index.html + fixed inline JSX style"]
    S6["Step 6: Create 4 data modules (6A) + 5 reusable UI primitives (6B)"]
    S7["Step 7: Build top half 7A (Navbar, Hero, Features) -> bottom half 7B (Testimonials, Services, Pricing, Footer)"]
    S8["Step 8: Audit SVG/JSX attributes + ESLint (0 errors) + Vite Build (283ms)"]

    S0 --> S0Fix --> S1 --> S2 --> S3 --> S3Fix --> S4 --> S5 --> S5Fix --> S6 --> S7 --> S8
```

- **Step 0 — Starter Baseline:** Checked out `assignment-1-batch-4` in [`rnext/`](./rnext) using `git checkout -f` (clearing leftover staged deletions on `main`) and kept `rnext/` strictly read-only.
- **Step 1 — Scaffold:** Ran `npm create vite@latest` (`brillance`, React + JavaScript) beside `rnext/` and deleted default Vite boilerplate (`App.css`, starter SVGs/PNGs).
- **Step 2 — Tailwind CSS v4:** Installed `tailwindcss` and `@tailwindcss/vite` (`^4.3.5`), registered `tailwindcss()` in [`vite.config.js`](./brillance/vite.config.js), added `@import "tailwindcss";` to [`src/index.css`](./brillance/src/index.css), and verified arbitrary color tokens live on `localhost:5173`.
- **Step 3 — Architecture Setup:** Audited [`rnext/index.html`](./rnext/index.html) (noting the header-only Pricing block and Services bento naming), created the 4-layer `src/` directories, and moved a misplaced `icons/ui` folder to [`src/components/ui`](./brillance/src/components/ui).
- **Step 4 — Metadata, Assets & Base CSS:** Copied `logo.svg` to [`public/logo.svg`](./brillance/public/logo.svg) (fixing the starter's broken favicon path) and images to `src/assets/images/`; configured Google Fonts (`Inter`, `Instrument Serif`) in [`index.html`](./brillance/index.html); migrated `<style>` rules into `@theme` and `@layer base` in [`src/index.css`](./brillance/src/index.css).
- **Step 5 — SVG Extraction:** Extracted all 7 `<svg>` elements into [`src/components/icons/`](./brillance/src/components/icons), converting HTML attributes to JSX (`className`, `strokeWidth`, `strokeLinecap`, `strokeLinejoin`, single-line `style={{ filter: "..." }}`) and restoring an accidental edit in `rnext/index.html`.
- **Step 6 — Data & UI Primitives:** Authored 4 ES-imported data arrays in [`src/data/`](./brillance/src/data) and 5 primitives in [`src/components/ui/`](./brillance/src/components/ui), removing `shadow-xs` in [`SectionBadge.jsx`](./brillance/src/components/ui/SectionBadge.jsx) so Tailwind v4 wouldn't override the custom 4px halo shadow.
- **Step 7 — Page Sections:** Built top half (`Navbar`, `Hero`, `Features`) for mid-build visual check, then bottom half (`Testimonials`, `Services`, `Pricing`, `Footer`), assembling all 7 inside [`App.jsx`](./brillance/src/App.jsx) and deduplicating minor redundant Tailwind classes.
- **Step 8 — Verification:** Confirmed `0` raw `<svg>` tags outside `icons/`, `0` HTML-only attributes in JSX, `npm run lint` passing (`0` errors/warnings), and `npm run build` succeeding (`46` modules, `7` hashed images, `283ms`).

---

## 5. Real Debugging Traps and Engineering Lessons

```mermaid
flowchart TD
    Start["Browser CSS Cascade Priority (Highest Priority Wins)"]

    subgraph Bad["TRAP: Unlayered * Reset in src/index.css"]
        B1["Unlayered * border-[rgba(55,50,47,0.08)] (BEATS ALL LAYERS)"]
        B2["@layer utilities: border-[#E0DEDB] (SILENTLY OVERRIDDEN)"]
        B1 -.->|"clobbers"| B2
    end

    subgraph Good["FIX: Wrapped Inside @layer base"]
        G1["@layer utilities: border-[#E0DEDB] (WINS)"]
        G2["@layer base: * border-[rgba(55,50,47,0.08)] (Safe Default)"]
        G1 -->|"overrides cleanly"| G2
    end

    Start --> Bad
    Start --> Good
```

> [!WARNING]
> **Tailwind CSS v4 Cascade Rule:** In CSS Cascade Layers, **any unlayered rule overrides every `@layer` rule** regardless of specificity. Always wrap element resets (`*`, `body`, `:root`) inside `@layer base { ... }`.

| Trap Encountered | Root Cause | Exact Fix Applied |
| --- | --- | --- |
| **`git checkout` aborted on `README.md`** | Staged deletions on `main` in `rnext/` blocked branch switching. | Verified no personal edits in `rnext/`, then ran `git checkout -f assignment-1-batch-4`. |
| **Broken starter favicon** | `rnext/index.html` pointed to missing `./assets/images/services/logo.svg`. | Placed file at [`public/logo.svg`](./brillance/public/logo.svg) and linked `href="/logo.svg"`. |
| **Tailwind v4 `@layer base` cascade trap** | Unlayered `* { @apply border-... }` overrode `@layer utilities`. | Wrapped `:root`, `*`, and `body` inside `@layer base` in [`src/index.css`](./brillance/src/index.css). |
| **Tailwind v4 `shadow-xs` conflict** | `shadow-xs` exists in v4 and overwrote the custom 4px badge halo. | Removed `shadow-xs`, keeping `shadow-[0px_0px_0px_4px_rgba(55,50,47,0.05)]` in [`SectionBadge.jsx`](./brillance/src/components/ui/SectionBadge.jsx). |
| **JSX edited inside `.html`** | React `style={{ ... }}` syntax broke plain HTML/CSS parsing in `rnext/index.html`. | Kept JSX strictly in `brillance/src/` and ran `git checkout -- index.html` in `rnext/`. |
| **Multi-line JS string in `style={{}}`** | Double-quoted JS strings cannot break across newlines. | Put `filter: "hue-rotate(15deg) saturate(0.7) brightness(1.2)"` on one line in [`HeroPatternIcon.jsx`](./brillance/src/components/icons/HeroPatternIcon.jsx). |
| **Plain string image paths in Vite** | Raw `"./assets/..."` strings break when `vite build` hashes assets. | Switched all 7 service images to ES `import`s in [`features.js`](./brillance/src/data/features.js) and [`services.js`](./brillance/src/data/services.js). |
| **Unwanted `66px` section gaps** | Placing sections directly inside the `lg:gap-[66px]` parent inserts gaps between borders. | Preserved the `lg:pt-[216px]` inner wrapper in [`App.jsx`](./brillance/src/App.jsx). |

---

## 6. Assignment Verification Scorecard

| Assignment Requirement | Status | Proof in `./brillance/` |
| --- | --- | --- |
| **Create React app via `npm create vite@latest`** | ✅ Done | React `^19.3.1` + Vite `^8.4.0` in [`package.json`](./brillance/package.json) |
| **Install & configure Tailwind CSS v4** | ✅ Done | `tailwindcss` + `@tailwindcss/vite` `^4.3.5` in [`vite.config.js`](./brillance/vite.config.js) & [`src/index.css`](./brillance/src/index.css); zero v3 config files |
| **Convert full template (Styles, Fonts, Meta)** | ✅ Done | Meta, `Inter` + `Instrument Serif`, `/logo.svg` in [`index.html`](./brillance/index.html); `@theme` + `@layer base` in [`src/index.css`](./brillance/src/index.css) |
| **Separate component per section + UI primitives** | ✅ Done | 7 sections (`Navbar`, `Hero`, `Features`, `Testimonials`, `Services`, `Pricing`, `Footer`) + 5 primitives (`SectionBadge`, `SidePattern`, `FeatureCard`, `ServiceCard`, `FooterColumn`) |
| **Services cards via Array + `.map()` + props** | ✅ Done | 4 cards in [`src/data/services.js`](./brillance/src/data/services.js) -> [`Services.jsx`](./brillance/src/components/Services.jsx) -> [`ServiceCard.jsx`](./brillance/src/components/ui/ServiceCard.jsx) |
| **Features cards via Array + `.map()` + props** | ✅ Done | 3 cards in [`src/data/features.js`](./brillance/src/data/features.js) -> [`Features.jsx`](./brillance/src/components/Features.jsx) -> [`FeatureCard.jsx`](./brillance/src/components/ui/FeatureCard.jsx) |
| **Additional data-driven loops** | ✅ Done | [`navigation.js`](./brillance/src/data/navigation.js) (`Navbar`) + [`footer.js`](./brillance/src/data/footer.js) (`FooterColumn` x 3) |
| **Separate component for every `<svg>` tag** | ✅ Done | All 7 SVGs in [`src/components/icons/`](./brillance/src/components/icons); `0` raw `<svg>` tags outside `icons/` |
| **Strict pixel-perfect fidelity** | ✅ Done | Exact copy, colors, spacing, typography, and header-only `Pricing` preserved verbatim |
| **Clean lint & production build** | ✅ Done | `npm run lint` (`0` errors/warnings); `npm run build` (`46` modules, `7` hashed images, `283ms`) |

---

> [!NOTE]
> **Build provenance:** **Learn with Sumit — Reactive Accelerator (Batch 4), Assignment 1** | Audited `2026-12-07` against [`./brillance/`](./brillance) | Checks: static codebase & `dist/assets/` inspection + PowerShell 5.1 link, Mermaid, and lockfile version audit (`npm run lint` / `npm run build` metrics recorded during the original build).
