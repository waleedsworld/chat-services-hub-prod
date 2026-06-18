<h1 align="center">💬 Chat Services Hub</h1>

<p align="center">
  <strong>Every WhatsApp business workflow, under one roof.</strong><br />
  Messaging, OTP, surveys, alerts, leads, trading bots — and a live API playground to poke at it all.
</p>

<p align="center">
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-22c55e.svg" />
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" />
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-06b6d4?logo=tailwindcss&logoColor=white" />
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-25D366.svg" />
</p>

A single, hand-built React front-end that ties together eight WhatsApp-flavoured services into one tidy, theme-aware hub. Think of it as the switchboard for a whole messaging platform: pick a tile, land on a rich service page, and get straight to the good stuff.

**🔗 Run it in under a minute** — jump to [Getting started](#-getting-started-from-absolute-zero) and you'll have it live on `localhost:8080`.

<p align="center">
  <img src="assets/demo.gif" alt="Chat Services Hub — walkthrough of the landing page and service pages" width="100%" />
</p>

<p align="center"><em>A quick spin through the homepage and a few service pages.</em></p>

<p align="center"><strong>🌐 Live demo:</strong> deploying soon</p>

<p align="center">
  <img src="docs/media/home-desktop.png" alt="Chat Services Hub landing page" width="100%" />
</p>

---

## ✨ Why it's cool

- **Eight services, one hub.** Anonymous messaging, e-SIM numbers, OTP delivery, marketing & leads, bulk surveys, API integration, a trading bot and a real-time alerts service — all reachable from a single homepage grid (and a slide-out drawer).
- **A real API playground.** Fire test requests, review numbers, and read the built-in API documentation without leaving the app.
- **Light & dark, done right.** A one-tap theme toggle that actually remembers your choice.
- **Genuinely responsive.** Looks sharp on a 4K monitor and thumb-friendly on a phone — the service grid reflows from four columns down to one.
- **No dead ends.** Every navigation link, drawer item and CTA goes somewhere real, with a friendly 404 catching anything that doesn't.

<p align="center">
  <img src="docs/media/services-grid.png" alt="Services grid" width="100%" />
</p>

---

## 🧰 Tech stack

| Layer | Tooling |
|------|---------|
| Framework | [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build tool | [Vite 5](https://vitejs.dev/) (SWC-powered) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) |
| Routing | [React Router v6](https://reactrouter.com/) |
| Data/UX | TanStack Query, React Hook Form + Zod, Recharts, Sonner toasts |
| Icons | [lucide-react](https://lucide.dev/) |

---

## 🚀 Getting started (from absolute zero)

New to all this? No sweat — here's the whole thing, copy-paste friendly.

### 1. Install the prerequisites

You need **Node.js 18 or newer** (which comes with `npm`). Check what you've got:

```bash
node --version
npm --version
```

If Node is missing or old, the comfiest way to manage it is [nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```bash
# install nvm, then:
nvm install 20
nvm use 20
```

### 2. Grab the code

```bash
git clone https://github.com/waleedsworld/chat-services-hub-prod.git
cd chat-services-hub-prod
```

### 3. Install the dependencies

```bash
npm install
```

### 4. Fire up the dev server

```bash
npm run dev
```

Vite will print a local URL (usually **http://localhost:8080**). Open it in your browser and you're off. 🎉
Save any file and the page hot-reloads instantly.

### 5. Build for production (optional)

```bash
npm run build      # outputs a static site to dist/
npm run preview    # serves that build locally so you can sanity-check it
```

That `dist/` folder is a plain static bundle — drop it on Cloudflare Pages, Netlify, Vercel, GitHub Pages, or any bucket that serves HTML.

---

## 🗺️ Routes at a glance

| Path | What lives there |
|------|------------------|
| `/` | Landing page — hero, services grid, footer |
| `/anonymous-message` | Anonymous WhatsApp messaging |
| `/e-whatsapp-sim` | Virtual e-SIM WhatsApp numbers |
| `/otp-service` | One-time-password delivery |
| `/marketing-leads` | Marketing & lead capture |
| `/bulk-surveys` | Large-scale in-chat surveys |
| `/api-integration` | Developer API + docs |
| `/trading-bot` | Conversational trading bot |
| `/alerts-service` | Real-time alerts |
| `/create-list`, `/create-campaign`, `/campaigns` | Campaign & contact-list tooling |
| `/api-testing`, `/test-api`, `/review-numbers` | The API playground |
| _anything else_ | A friendly 404 |

---

## 📸 A few more looks

| Dark mode | OTP service page |
|-----------|------------------|
| ![Dark mode](docs/media/home-dark.png) | ![OTP service](docs/media/otp-service.png) |

| Alerts service | Mobile |
|----------------|--------|
| ![Alerts service](docs/media/alerts-service.png) | <img src="docs/media/home-mobile.png" width="260" alt="Mobile view" /> |

---

## 🏗️ Architecture

It's a pure client-side SPA — no server of its own. `main.tsx` mounts the app,
`App.tsx` wires every route through React Router v6, and each service lives in its
own page under `src/pages/`. Shared chrome (Navbar, Hero, SideDrawer, Footer) is
composed from `src/components/`, styled with Tailwind and shadcn/ui primitives.
The `apiService` layer in `src/services/` is the single fetch boundary, with
TanStack Query handling caching and request state. Theme is persisted client-side
via the `use-theme` hook, and everything builds down to a static bundle in `dist/`.

```mermaid
flowchart LR
  U[User] --> R[React Router]
  R --> P[Service pages]
  P --> Q[TanStack Query]
  Q --> S[apiService]
  S --> API[(WhatsApp APIs)]
```

---

## 🧪 A/B testing

A tiny, dependency-free experimentation harness lives in `src/lib/ab-testing`.
Variant assignment is a **pure function** of a stable per-visitor id (stored in
`localStorage`), so the same visitor always sees the same variant with no
backend involved.

**Define an experiment** in `src/lib/ab-testing/config.ts`:

```ts
{
  id: "hero-cta-copy",
  variants: [
    { id: "control", weight: 1 },
    { id: "explore", weight: 1 },
  ],
}
```

**Read the assignment** anywhere under `<AbTestingProvider>` (already wired in
`App.tsx`):

```tsx
const variant = useVariant("hero-cta-copy");
const track = useAbTracker();

<Button onClick={() => track("cta_click", { variant })}>
  {variant === "explore" ? "Explore Services" : "Get Started"}
</Button>
```

An `experiment_exposure` event fires automatically on first render. Point events
at your analytics of choice via `<AbTestingProvider onEvent={...}>`; by default
they flow to `window.dataLayer` (if present) and to the console in dev. Force a
variant for QA with a URL query, e.g. `?ab_hero-cta-copy=explore`.

---

## 📂 Project structure

```
src/
├── components/         # Navbar, Hero, SideDrawer, ServicesSection, Footer, ScrollToTop
│   ├── api-docs/       # Embedded API documentation
│   └── ui/             # shadcn/ui primitives
├── lib/
│   ├── ab-testing/     # Lightweight A/B experimentation harness
│   └── utils.ts        # cn() + shared helpers
├── hooks/              # use-theme, use-mobile, use-toast
├── pages/              # One file per route (services, campaigns, API playground, 404)
├── services/           # apiService — the fetch layer
├── utils/              # helpers (sanitisation, etc.)
├── App.tsx             # Router + all route wiring
└── main.tsx            # App entry point
```

---

## 🤝 Contributing

PRs, issues and wild ideas are all welcome. The rule of thumb: keep it typed, keep it responsive, and run `npm run build` before you push so nothing sneaks through broken.

## 📄 License

MIT — do cool things with it. Built with care by **Waleed Ajmal**.
