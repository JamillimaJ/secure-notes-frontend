# Secure Note-Taking Platform - Frontend

A minimal, scratch-built React + TypeScript frontend for the Secure Note-Taking REST API.
Built without UI templates or heavy third-party packages (`react` and `react-dom` are the only runtime dependencies), focusing on complete API integration, clean state management, and WCAG AA accessibility.

- **Live Website**: `https://secure-notes.test-devsda.workers.dev`
- **Live Backend API**: `https://notes-api.duckdns.org`
- **Backend Repository**: `https://github.com/JamillimaJ/secure-notes-backend`

---

## Features & API Integration

- **Authentication**: Register (with comma-separated interests) and sign in with JWT persistence and automatic `/api/auth/me` session hydration.
- **My Notes**: Paginated personal note management (create, inline edit, delete).
- **Users by Interests (Aggregation Scenario 1)**: Paginated view of users grouped by interests with a debounced interest filter (`useDebounce`) and clickable member links.
- **User Posts (`$lookup` Aggregation Scenario 2)**: Publish public posts, browse all posts sorted by Last Updated (`All Posts`), or find any user with a keyboard-accessible live name autocomplete (`GET /api/users/search`) to inspect their paginated posts via `GET /api/users/:userId/posts`.
- **Profile**: View account metadata and update own name and interests.
- **All Users & All Users' Notes** (visible only when `role === 'admin'`): Dedicated `All Users` tab with paginated user management and Add/Edit User form, plus an `All Users' Notes` tab combining everyone's notes with the admin's own `My Notes`.

---

## Architecture & Engineering Highlights

- **Zero Heavy Dependencies**: Uses native `fetch` in `src/lib/api.ts` instead of `axios` and semantic CSS instead of a UI framework (~75 kB gzipped production JS bundle).
- **React Patterns**: Feature-based component organization (`src/components/features/`), `AuthContext` + `useAuth` hook, class-based `ErrorBoundary`, and `useDebounce`.
- **Accessibility**: Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`), keyboard skip link, explicit `<label htmlFor>` bindings, `aria-current="page"`, `aria-busy`, `role="alert"`, and `aria-live="polite"`.

```text
src/
├── components/
│   ├── ErrorBoundary.tsx
│   ├── ui/               # Pagination, StatusBanner
│   └── features/         # Auth, Notes, AllUsers, AllUsersNotes, Interests, UserPosts, Profile
├── context/              # AuthContext (JWT storage + /api/auth/me hydration)
├── hooks/                # useDebounce
├── lib/                  # Typed native fetch API client
├── styles/               # Minimal high-contrast semantic CSS
└── types/                # Strict TypeScript API contracts
```

---

## Local Development

```bash
cp .env.example .env
# Ensure VITE_API_URL points to your running backend (default: http://localhost:5000)
npm install
npm run dev
```

### Demo Credentials (Live Environment)

- **Admin**: `admin@example.com` / `AdminPass123!`
- **Regular User**: `alice@example.com` / `Password123!`

---

## Deployment

- **Cloudflare Workers (Wrangler Edge Proxy)**: See [ops/README.md](ops/README.md) for the Git-guarded `ops/deploy.sh` workflow that compiles the SPA with `VITE_API_URL=""`, serves static assets from Cloudflare Edge (`[assets]`), and proxies `/api/*` to the HTTPS backend.
- **Vercel**: Connect this repository, keep [vercel.json](vercel.json) for SPA rewrites, and set `VITE_API_URL` to your backend URL.
