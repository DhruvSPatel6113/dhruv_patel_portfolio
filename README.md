# Dhruv Patel Portfolio (`v2.0.0`)

An interactive 3D narrative developer portfolio for **Dhruv Patel** (B.Tech CSE '29 at VIT Vellore) showcasing robotics, edge AI, embedded systems, industrial automation, and full-stack software engineering.

**Live Deployment:** [https://dhruvpatel-umber.vercel.app](https://dhruvpatel-umber.vercel.app/)

---

## 1. Project Overview (Non-Technical)

### Purpose & Target Audience
This web application is a personal engineering portfolio designed for **technical recruiters, hiring managers, research collaborators, hackathon peers, and engineering teams**. Rather than presenting a static resume, it turns the visitor's browser into an interactive industrial studio:

1. **4-Arm Robotic Assembly Loader (`RobotLoader`)**: When the site opens, a 3D multi-arm robotic cell assembles the hero robotic arm on a workbench, locks it into place, and docks it into the main page while playing synthesized mechanical/pneumatic Web Audio sound effects.
2. **Laser-Engraved Hero Stage (`HeroSection`)**: Once the loader finishes, the viewport transitions into a letterboxed dark-room sequence where a 3D faceted industrial robotic arm (`RoboticArmStage`) traces and "laser-engraves" Dhruv's name and headline with sparks and an optical spotlight, then cools into a crisp light studio theme and tracks the user's cursor.
3. **Scroll-Driven Narrative & Technical Showcase**: Visitors smoothly scroll (powered by Lenis + GSAP) through seven modular acts:
   - **Act 00 (`#act-0`) — Hero**: Status badge, laser-engraved title, headline, GitHub link, and CTA to featured projects.
   - **Act 01–02 (`#act-1`, `#act-2`) — Origin Story**: Four narrative chapters (`StorySection`) chronicling Dhruv's journey from his father's factory workshop to custom 24V/5V PCBs and edge AI research, including a **Test Pneumatic Actuation** button.
   - **Act 03 (`#act-3`) — Research**: Accepted/published conference papers (`ResearchSection`) with quantitative metrics, hardware/software stacks, and optional paper/repo links.
   - **Act 04 (`#act-4`) — Experience & Leadership**: Filterable cards (`ALL`, `WORK`, `WINS & BUILDS`, `CLUBS`) prioritizing work/internships first, followed by hackathons and campus clubs.
   - **Act 05 (`#act-5`) — Featured Projects**: Interactive project cards (`ModernProjectGrid`) where each card has `Overview`, `Architecture`, and `Key Metrics` tabs, tech stack tags, and GitHub/live demo links.
   - **Act 06 (`#act-6`) — Beyond Engineering**: Sports, music, and travel highlights (`BeyondSection`).
   - **Act 07 (`#act-7`) — Direct Contact**: A contact form (`ContactSection`) that dispatches emails via `/api/contact` (Nodemailer SMTP).
4. **Stealth 2FA Content Management System (`SecretCMSModal`)**: The site owner can press `Ctrl + Shift + D` (or `Cmd + Shift + D` on macOS) or type secret keywords (`sudo dhruv`, `access --admin`, `admin`) in the contact message box or command palette to open a password + 6-digit email OTP-protected CMS modal. Edits update the live UI immediately, persist to `localStorage`, and can be exported as JSON to paste back into `src/data/portfolioData.ts`.

---

## 2. Tech Stack & Dependencies

Exact versions from `package.json`:

### Runtime Dependencies
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `next` | `^14.2.15` | Next.js App Router framework & API routes |
| `react` | `^18.3.1` | UI component library |
| `react-dom` | `^18.3.1` | React DOM renderer |
| `three` | `^0.169.0` | WebGL 3D engine (meshes, shaders, post-processing, `RoomEnvironment`) |
| `@react-three/fiber` | `^8.17.10` | React renderer for Three.js (`Canvas`, `useFrame`, `useThree`) |
| `@react-three/drei` | `^9.114.0` | Three.js helpers (`ContactShadows`, `Sparkles`, `Float`) |
| `gsap` | `^3.15.1` | Timelines, `SplitText`, `DrawSVGPlugin`, `ScrollTrigger`, `quickTo` |
| `lenis` | `^1.3.29` | Smooth wheel/touch scrolling synced with `gsap.ticker` |
| `framer-motion` | `^11.11.9` | Installed motion library |
| `lucide-react` | `^0.453.0` | UI icon set |
| `nodemailer` | `^6.9.15` | Server-side SMTP email delivery for `/api/contact` and `/api/cms/auth` |
| `@vercel/analytics` | `^2.0.1` | Page analytics in `src/app/layout.tsx` |
| `canvas-confetti` | `^1.9.3` | Installed confetti effects package |
| `clsx` | `^2.1.1` | Conditional class name utility |
| `tailwind-merge` | `^2.5.4` | Tailwind class merging utility |

### Development Dependencies
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `typescript` | `^5.6.3` | Static type checking (`strict: true`) |
| `tailwindcss` | `^3.4.14` | Utility-first CSS framework |
| `postcss` | `^8.4.47` | CSS processing |
| `autoprefixer` | `^10.4.20` | Vendor prefixing |
| `@types/node` | `^20.17.0` | Node.js TypeScript definitions |
| `@types/react` | `^18.3.12` | React TypeScript definitions |
| `@types/react-dom` | `^18.3.12` | ReactDOM TypeScript definitions |
| `@types/three` | `^0.169.0` | Three.js TypeScript definitions |
| `@types/nodemailer` | `^6.4.16` | Nodemailer TypeScript definitions |
| `@types/canvas-confetti` | `^1.9.0` | Canvas Confetti TypeScript definitions |

---

## 3. System Architecture & Data Flow

The application is a **client-hydrated Next.js 14 App Router** project with **three serverless API route handlers**:

1. **Data Initialization & Persistence**: Default content lives in `src/data/portfolioData.ts` (typed by `src/types/index.ts`). On mount, `src/app/page.tsx` checks `localStorage` under the key `dhruv_portfolio_v2_content` and hydrates any saved CMS overrides into `siteContent` state.
2. **Lifecycle & Scroll Lock**:
   - While `isLoadingScreen` is `true`, `RobotLoader` runs a ~10.7s GSAP + Three.js assembly & docking sequence. Page scroll is locked (`overflow: hidden`).
   - When `RobotLoader` calls `onComplete`, `HeroSection` becomes active (`isActive={true}`), locks scroll until `onEngravingComplete` fires, toggles `isEngravingDark` for the darkroom laser-engraving sequence, and then unlocks scroll and starts `Lenis` smooth scrolling synced to `gsap.ticker`.
3. **API Routes**:
   - `POST /api/contact`: Validates `{ name, email, subject, message }`, logs the payload, and sends an HTML/text email via `nodemailer` if `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are configured.
   - `POST /api/cms/auth`: Implements a stateless HMAC-SHA256 signed `HttpOnly` cookie (`cms_otp_challenge`) 2FA flow with actions `verify_password`, `resend_otp`, and `verify_otp` (3 max attempts, 5-minute TTL, emails 6-digit OTP via SMTP).
   - `POST /api/cms/update`: Validates `{ content }` or `{ projects }` payloads and returns a session confirmation response; actual client persistence happens via `onUpdateContent` in `page.tsx` (`localStorage`).

```mermaid
flowchart TD
    Data["src/data/portfolioData.ts (Default PortfolioData)"] --> Page["src/app/page.tsx (Home State & Lenis Scroll)"]
    LS["Browser localStorage (dhruv_portfolio_v2_content)"] <--> Page

    Page --> Loader["src/sections/loading/index.tsx (RobotLoader 3D Cell)"]
    Loader -- "onComplete()" --> Hero["src/sections/hero/index.tsx (HeroSection)"]
    Hero --> Arm["src/sections/hero/RoboticArmStage.tsx (R3F + ShaderPass)"]
    Hero -- "onEngravingComplete()" --> Page

    Page --> Story["src/sections/story/index.tsx"]
    Page --> Research["src/sections/research/index.tsx"]
    Page --> Exp["src/sections/experience/index.tsx"]
    Page --> Proj["src/sections/projects/index.tsx -> ModernProjectGrid"]
    Page --> Beyond["src/sections/beyond/index.tsx"]
    Page --> Contact["src/sections/contact/index.tsx"]

    Contact -- "POST /api/contact" --> ApiContact["src/app/api/contact/route.ts"]
    ApiContact -- "Nodemailer SMTP" --> Email["Destination Email"]

    Page -- "Ctrl+Shift+D or Secret Trigger" --> CMS["src/shared/admin/SecretCMSModal.tsx"]
    CMS -- "POST /api/cms/auth" --> ApiAuth["src/app/api/cms/auth/route.ts (Passcode + HMAC Cookie OTP)"]
    ApiAuth -- "6-digit OTP via SMTP" --> Email
    CMS -- "POST /api/cms/update + onUpdateContent()" --> Page
```

---

## 4. Complete Codebase Map (File-by-File Reference)

### Annotated Directory Tree

```text
dhruv_patel_portfolio/
├── .env.example                          # Sample SMTP environment variables
├── .gitignore                            # Git ignore rules
├── LICENSE                               # Repository license
├── next-env.d.ts                         # Next.js TypeScript ambient declarations
├── next.config.mjs                       # Next.js config (transpiles three, R3F, drei; externals canvas)
├── package.json                          # Dependencies, scripts (dev, build, start, lint)
├── package-lock.json                     # Locked dependency tree
├── postcss.config.js                     # PostCSS config for Tailwind & Autoprefixer
├── README.md                             # This documentation
├── tailwind.config.js                    # Tailwind theme (cyber colors, glow shadows, scanline anim)
├── tsconfig.json                         # TypeScript config (@/* -> ./src/*, excludes v1_archive)
├── public/
│   ├── favicon.svg                       # Site & OpenGraph icon
│   ├── icons.svg                         # SVG icon sprite/asset
│   └── models/
│       └── RobotExpressive.glb           # 3D GLB model asset
└── src/
    ├── app/
    │   ├── globals.css                   # Tailwind directives, custom scrollbars, .studio-grid, .glass-panel
    │   ├── layout.tsx                    # RootLayout, SEO metadata, Vercel <Analytics />
    │   ├── page.tsx                      # Main client orchestrator (Home), Lenis, scroll lock, CMS & sections
    │   └── api/
    │       ├── contact/
    │       │   └── route.ts              # POST /api/contact (Nodemailer email dispatch)
    │       └── cms/
    │           ├── auth/
    │           │   └── route.ts          # POST /api/cms/auth (CMS_PASSWORD + 6-digit email OTP + HMAC cookie)
    │           └── update/
    │               └── route.ts          # POST /api/cms/update (session CMS payload validation)
    ├── data/
    │   └── portfolioData.ts              # Single source of truth for all portfolio sections
    ├── sections/
    │   ├── loading/
    │   │   └── index.tsx                 # RobotLoader: 3D 4-arm assembly & docking sequence
    │   ├── hero/
    │   │   ├── index.tsx                 # HeroSection: GSAP SplitText/DrawSVG laser engraving + spotlight
    │   │   ├── RoboticArmStage.tsx       # R3F 3D robotic arm, laser beam, sparks, CinematicShader PostStack
    │   │   ├── armLayout.ts              # Shared 3D arm dimensions, restPose, createFacetedLinkGeometry
    │   │   └── glyphPaths.ts             # Single-stroke SVG paths (GLYPH_STROKES) for A-Z, 0-9, punctuation
    │   ├── story/
    │   │   └── index.tsx                 # StorySection: Narrative chapters + pneumatic actuator trigger
    │   ├── research/
    │   │   └── index.tsx                 # ResearchSection: Conference papers, metrics, hardware/software stacks
    │   ├── experience/
    │   │   └── index.tsx                 # ExperienceSection: Filterable work/achievement/club cards
    │   ├── projects/
    │   │   ├── index.tsx                 # ProjectsSection wrapper
    │   │   └── ModernProjectGrid.tsx     # Tabbed project cards (Overview / Architecture / Key Metrics)
    │   ├── beyond/
    │   │   └── index.tsx                 # BeyondSection: Sports, music, travel cards with dynamic Lucide icons
    │   └── contact/
    │       └── index.tsx                 # ContactSection: Form + secret CMS keyword triggers
    ├── shared/
    │   ├── admin/
    │   │   └── SecretCMSModal.tsx        # 3-stage 2FA modal (password -> OTP -> full-site tab editor)
    │   ├── animations/
    │   │   ├── GsapTextReveal.tsx        # ScrollTrigger word-by-word reveal heading
    │   │   ├── MagneticButton.tsx        # Cursor-following magnetic button with click sound
    │   │   └── TiltCard.tsx              # 3D perspective hover tilt card
    │   ├── 3d/
    │   │   └── StoryStage.tsx            # Standalone R3F AmbientDepthField canvas (not mounted in page.tsx)
    │   └── hud/
    │       ├── CommandPalette.tsx        # Search/command modal (mounted in page.tsx)
    │       ├── ChapterRail.tsx           # Left spatial timeline rail (available, not mounted in page.tsx)
    │       ├── RotaryThrottle.tsx        # Interactive rotary dial (available, not mounted in page.tsx)
    │       └── TelemetryHUD.tsx          # Top HUD with IST clock & sound toggle (not mounted in page.tsx)
    ├── types/
    │   └── index.ts                      # TypeScript interfaces for PortfolioData and all sections
    └── utils/
        └── audio.ts                      # PrecisionSoundSystem (Web Audio API synth exported as `sound`)
```

### Detailed Breakdown of Key Files

- **`src/types/index.ts`**: Defines `HeroContent`, `ResearchItem`, `ExperienceItem`, `ProjectItem`, `ChapterStory`, `BeyondItem`, `ContactContent`, and the root `PortfolioData` interface.
- **`src/data/portfolioData.ts`**: Exports `portfolioData: PortfolioData`. Contains `profile`, `hero`, `chapters` (4 acts), `research` (ICRTAC'26 paper), `experiences` (4 items), `projects` (8 items), `beyond` (4 items), and `contact`.
- **`src/app/page.tsx`**: Exports `Home`. Manages `isLoadingScreen`, `isEngravingDone`, `isEngravingDark`, `activeAct`, `isGripperCycling`, `isCommandPaletteOpen`, `isSecretCMSOpen`, and `siteContent`. Registers `Ctrl+Shift+D` / `Cmd+Shift+D` for the CMS and initializes `Lenis` on `gsap.ticker` once loading and engraving complete.
- **`src/sections/loading/index.tsx`**: Exports `RobotLoader`. Uses `@react-three/fiber` `Canvas`, `StudioEnvironment` (`RoomEnvironment`), `solveAndApplyArmIK`, `evalPickPlace`, and `PickPlaceArmMesh` to animate a 9.0s assembly + 0.5s hold + 1.0s docking sequence before fading out.
- **`src/sections/hero/index.tsx` & `RoboticArmStage.tsx`**: `HeroSection` registers GSAP `SplitText` and `DrawSVGPlugin`, builds per-character `<svg>` overlays using `getGlyphStrokes()` from `glyphPaths.ts`, drives `laserTargetRef` for the 3D arm in `RoboticArmStage.tsx`, and runs `CinematicPostStack` (`EffectComposer` + `RenderPass` + `ShaderPass` with `CinematicShader`).
- **`src/sections/hero/armLayout.ts`**: Exports `ArmPose`, `getArmLayout()`, `createFacetedLinkGeometry()`, `TURRET_SHROUD_POINTS`, `UPPER_BOOM_POINTS`, and `FOREARM_POINTS`—shared between `RobotLoader` and `RoboticArmStage` so the arm geometry matches seamlessly across the loader-to-hero handoff.
- **`src/sections/projects/ModernProjectGrid.tsx`**: Renders `projects` in a 2-column grid with per-card `activeTabs` state (`'overview' | 'arch' | 'metrics'`).
- **`src/shared/admin/SecretCMSModal.tsx`**: 3-stage modal (`'password' | 'otp' | 'studio'`). In `'studio'` stage, provides 7 tabs (`hero`, `story`, `research`, `experience`, `projects`, `beyond`, `contact`), plus `JSON` (copy to clipboard), `RESET` (restore `defaultPortfolioData`), and `SAVE ALL` (posts to `/api/cms/update` and updates `localStorage`).
- **`src/utils/audio.ts`**: Exports `sound` (`PrecisionSoundSystem` instance) with Web Audio API synthesized methods: `playRotaryTick()`, `playPneumatic()`, `playRelayClick()`, `playSnap()`, `playCartoonBoing()`, `playClick()`, `playSuccess()`, `playTransition()`.

---

## 5. Getting Started

### Prerequisites
- **Node.js** (v18+ or v20+ recommended; `@types/node` is `^20.17.0`)
- **npm** (or compatible package manager; `package-lock.json` is included)

### Installation
```bash
git clone https://github.com/DhruvSPatel6113/dhruv_patel_portfolio.git
cd dhruv_patel_portfolio
npm install
```

### Environment Variables
Create a `.env.local` file in the project root (see `.env.example`):

| Variable | Required? | Used By | Description |
| :--- | :--- | :--- | :--- |
| `SMTP_HOST` | Optional (Required for live email & 2FA) | `/api/contact`, `/api/cms/auth` | SMTP server host (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | Optional (Defaults to `587`) | `/api/contact`, `/api/cms/auth` | SMTP port |
| `SMTP_USER` | Optional (Required for live email & 2FA) | `/api/contact`, `/api/cms/auth` | SMTP username / sender email |
| `SMTP_PASS` | Optional (Required for live email & 2FA) | `/api/contact`, `/api/cms/auth` | SMTP password or Gmail App Password |
| `CMS_PASSWORD` | Required for Stealth CMS | `/api/cms/auth` | Master passcode for Stage 1 CMS login |
| `OTP_SECRET` | Optional | `/api/cms/auth` | Secret key for HMAC-SHA256 OTP cookies (falls back to `CMS_PASSWORD` if unset) |

> **Note:** Without `SMTP_*` variables, `/api/contact` still returns `200 OK` and logs transmissions to the server console, while `/api/cms/auth` returns `503` because 2FA requires email OTP delivery.

### Development, Build & Production Commands
```bash
# Start development server (http://localhost:3000)
npm run dev

# Build production bundle
npm run build

# Start production server (after build)
npm run start
```

---

## 6. Testing & Linting

- **ESLint**: Run Next.js linting via:
  ```bash
  npm run lint
  ```
- **TypeScript Type Check**: `package.json` does not define a separate typecheck script, so run:
  ```bash
  npx tsc --noEmit
  ```
- **Automated Tests**: No unit or end-to-end test suite (e.g., Jest, Vitest, Playwright) is currently configured in `package.json`.

---

## 7. Developer Editing Guide

### Common Edit Recipes

1. **Add or Edit a Project**:
   - Open `src/data/portfolioData.ts` and edit the `projects` array (`ProjectItem[]`).
   - Valid `category` values (from `src/types/index.ts`): `'edge-ai' | 'iot' | 'automation' | 'systems' | 'fullstack' | 'simulation' | 'finance'`.
   - Valid `modelType` values: `'code' | 'circuit' | 'chip' | 'robot' | 'chart'`.
   - Set `featured: true` to display the `FLAGSHIP` badge in `ModernProjectGrid.tsx`.

2. **Add a Research Paper, Experience, Story Chapter, or Beyond Item**:
   - Edit `research`, `experiences`, `chapters`, or `beyond` in `src/data/portfolioData.ts`.
   - In `ExperienceSection` (`src/sections/experience/index.tsx`), `type: 'work'` items are always sorted above `'achievement'` and `'club'` regardless of array order.
   - In `BeyondSection` (`src/sections/beyond/index.tsx`), `icon` maps to `Trophy`, `Activity`, `Music`, `Compass`, or `Sparkles` (defaults to `Sparkles` if unrecognized).

3. **Use the Built-in Stealth CMS for Live Edits**:
   - Press `Ctrl + Shift + D` (or type `sudo dhruv` / `admin` in the Contact form message field and submit).
   - Complete the 2FA flow (`CMS_PASSWORD` + 6-digit email OTP).
   - Edit any section, click **SAVE ALL** to preview live in `localStorage`, and click **JSON** to copy the full `PortfolioData` JSON for permanent commit into `src/data/portfolioData.ts`.

4. **Change Hero Name & Laser-Engraved Glyphs**:
   - Update `hero.name` in `src/data/portfolioData.ts`.
   - If using characters outside `A–Z`, `0–9`, `.`, `,`, `!`, `-`, add their 0–100 `viewBox` SVG stroke paths to `GLYPH_STROKES` in `src/sections/hero/glyphPaths.ts`; otherwise `getGlyphStrokes()` falls back to a rectangular box path.

5. **Customize Theme Colors, Grid & Glass Styles**:
   - Update Tailwind custom tokens (`cyber.*`, `glow-*`, `scanline`) in `tailwind.config.js`.
   - Update `.studio-grid`, `.glass-panel`, `.glass-panel-glow`, and scrollbar styles in `src/app/globals.css`.

### Important Gotchas
- **CMS Persistence Scope**: Saving in `SecretCMSModal` writes to the browser's `localStorage` (`dhruv_portfolio_v2_content`), **not** to `src/data/portfolioData.ts` on disk. To make CMS edits permanent for all visitors, export via the **JSON** button and update `src/data/portfolioData.ts`.
- **Hardcoded Recipient Email**: Both `src/app/api/contact/route.ts` (`to`) and `src/app/api/cms/auth/route.ts` (`TARGET_EMAIL`, `MASKED_EMAIL`) currently hardcode `patel.dhruv6113@gmail.com`. Update those constants if transferring ownership.
- **Unmounted Shared HUD Components**: `src/shared/3d/StoryStage.tsx`, `src/shared/hud/ChapterRail.tsx`, `src/shared/hud/RotaryThrottle.tsx`, and `src/shared/hud/TelemetryHUD.tsx` exist in the repository but are not currently rendered in `src/app/page.tsx`.
- **Command Palette Section IDs**: `CommandPalette.tsx` is mounted in `page.tsx`, but `isCommandPaletteOpen` currently has no global `Cmd/Ctrl+K` opener wired in `page.tsx`, and its action IDs (`playground`, `projects`, `skills`, `transmission`) differ from the current section IDs (`act-0` through `act-7`).

---

## Output & Screenshots

### Dhruv Patel 3D Portfolio — Hero & 3D Robotic Arm Stage
Live Next.js + Three.js / React Three Fiber landing view with the interactive 3D Robotic Arm assembly.

![Dhruv Patel 3D Portfolio — Hero & 3D Robotic Arm Stage](screenshots/output.png)
