# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Ward-My-Robe — a retro pixel-art outfit matching app for women.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, Tailwind CSS, Framer Motion

## App Features

1. **Match Checker** — Enter shirt + pants image URLs, analyzes dominant colors, checks color wheel harmony, shows MATCHING/NOT MATCHING with advice
2. **Save Outfits** — Save successful matching outfits with a custom name to the wardrobe database
3. **My Wardrobe** — View all saved outfits, delete them, or hit "AUTO-DRESS ME!" for a random outfit

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   │   └── src/
│   │       ├── lib/colorAnalysis.ts   # Color extraction + harmony analysis
│   │       └── routes/outfits.ts      # Outfit CRUD + analyze endpoints
│   └── ward-my-robe/       # React + Vite frontend (retro pixel aesthetic)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/
│       └── src/schema/outfits.ts  # Outfit table schema
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## API Endpoints

- `GET /api/healthz` — health check
- `POST /api/analyze` — analyze color harmony between shirt and pants images
- `GET /api/outfits` — list all saved outfits
- `POST /api/outfits` — save a new outfit
- `GET /api/outfits/random` — get a random saved outfit
- `DELETE /api/outfits/:id` — delete an outfit

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API types from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
