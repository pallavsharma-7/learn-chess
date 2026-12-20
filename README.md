# Learn Chess

Full-stack Chess Learning Platform monorepo built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express, and PostgreSQL.

## Architecture

The repository is structured as an npm workspaces monorepo with four clear boundaries:

```text
.
├── frontend/          # React + TypeScript + Vite + Tailwind CSS client
├── backend/           # Node.js + Express + TypeScript API server & PostgreSQL layer
│   └── src/
│       ├── config/    # Environment validation and configuration
│       ├── db/        # PostgreSQL connection pool and health checks
│       ├── routes/    # HTTP route handlers
│       ├── app.ts     # Express application setup
│       └── server.ts  # HTTP server entry point and graceful shutdown
├── shared/            # Shared TypeScript types and API contracts (@learn-chess/shared)
├── package.json       # Workspace root scripts and shared dev dependencies
└── tsconfig.base.json # Shared strict TypeScript compiler options
```

### Key Architectural Decisions

- **npm workspaces**: Native monorepo management without extra build-orchestration overhead. `@learn-chess/shared` compiles to `dist/` with type declarations so both `frontend` and `backend` consume identical API contracts.
- **Native ESM across workspaces**: `shared` and `backend` use `"type": "module"` with `NodeNext` module resolution, matching Vite's ESM model and running cleanly on Node.js without CommonJS/ESM interop shims.
- **Graceful database health reporting**: `backend/src/db/pool.ts` only initializes a PostgreSQL pool when `DATABASE_URL` is configured and reports `unconfigured`, `ok`, or `down` on `GET /api/health` rather than crashing at startup.
- **Vite dev proxy**: In development, Vite proxies `/api/*` requests to `http://localhost:4000`, avoiding CORS friction while keeping `CORS_ORIGIN` configured on Express for explicit cross-origin setups.
- **Core chess dependencies pre-installed**: `chess.js` and `stockfish` (WASM) are installed in the workspace for upcoming gameplay, puzzle, and engine integration phases.

## Prerequisites

- Node.js 20+ (tested with Node.js 24)
- npm 10+
- PostgreSQL (optional for the foundation health check; required for persistence features)

## Setup

1. Install all workspace dependencies from the repository root:

```bash
npm install
```

2. Configure environment variables:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` with your PostgreSQL `DATABASE_URL` when ready:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/learn_chess
```

## Running the Application

### Development

Start `shared` (watch mode), `backend` (`tsx watch`), and `frontend` (`vite`) concurrently:

```bash
npm run dev
```

Or run individual workspaces:

```bash
npm run dev:backend
npm run dev:frontend
```

Default local URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000`
- Health endpoint: `http://localhost:4000/api/health` (proxied at `http://localhost:5173/api/health`)

### Type Checking, Tests & Production Build

Run TypeScript type checking across all workspaces:

```bash
npm run typecheck
```

Run all unit and engine tests (chess rules, board annotations, Stockfish UCI client, curriculum validation, teaching progression, and progress storage):

```bash
node --test frontend/src/chess/engine.test.ts frontend/src/chess/annotations.test.ts frontend/src/engine/stockfishClient.test.ts frontend/src/learn/curriculum.test.ts frontend/src/learn/teachingSession.test.ts frontend/src/learn/progressStorage.test.ts
```

### Features

- **Play**: Interactive 8x8 chessboard (`chess.js`) with **Play vs AI** (Stockfish 19 Lite WASM via Web Worker, 5 difficulty presets, White/Black selection), **Pass & Play**, and right-click/drag board annotations (arrows and square highlights).
- **Learn**: Structured 6-section curriculum with 5-stage interactive teaching lessons (Learn, Demonstrate, Understand, Practise, Review), move comparisons, curated hints, board annotations, reset/retry support, and `localStorage` progress tracking fallback when PostgreSQL is not configured.

Build `shared`, `backend`, and `frontend`:

```bash
npm run build
```

Run the compiled backend in production:

```bash
npm run start --workspace=backend
```

