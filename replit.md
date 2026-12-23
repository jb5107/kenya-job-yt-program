# KenyaJobs — Kenyan Job Opportunity Portal

A full-stack recruitment platform connecting job seekers and employers across all 47 Kenyan counties.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, served at `/api`)
- `pnpm --filter @workspace/kenyajobs run dev` — run the frontend (port 23357, served at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — HMAC token signing

## Deployment Steps (Live Server)

1. **Environment**: Set `DATABASE_URL`, `SESSION_SECRET`, and `NODE_ENV=production` on your host.
2. **Install**: Run `pnpm install --frozen-lockfile`.
3. **Build**: Run `pnpm run build`. This generates the compiled API and the static frontend bundle.
4. **Database**: Run `pnpm --filter @workspace/db run push` to ensure the live DB matches the schema.
5. **Start**: Run `pnpm --filter @workspace/api-server start` (or `node artifacts/api-server/dist/index.js`).

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + shadcn/ui + wouter routing + Tanstack Query
- API: Express 5 + Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Charts: Recharts
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/kenyajobs/` — React frontend (landing, jobs browse, job detail, auth, dashboards)
- `artifacts/api-server/src/routes/` — API routes (auth, jobs, applications, companies, profile, dashboard, admin)
- `lib/db/src/schema/` — Drizzle ORM schema (users, profiles, companies, jobs, applications)
- `lib/api-client-react/src/generated/api.ts` — Generated React Query hooks
- `lib/api-zod/src/generated/api.schemas.ts` — Generated Zod schemas
- `lib/api-spec/` — OpenAPI spec (source of truth for API contracts)

## Architecture decisions

- **Custom HMAC token auth**: JWT-like tokens signed with SESSION_SECRET. Stored in localStorage as `kenyajobs_token`.
- **Static county/category data**: 47 Kenyan counties and 12 job categories are static data served from the API (no DB table needed).
- **Contract-first API**: OpenAPI spec defined first, hooks/schemas generated via Orval. All route handlers use the generated Zod schemas for input validation.
- **Role-based routing**: Three roles — `seeker`, `employer`, `admin`. Frontend protects routes via `ProtectedRoute` component.
- **Employer company required**: Employers must create a company profile before posting jobs (enforced server-side).

## Product

- **Job seekers**: Register, browse jobs by county/category/type, apply with cover letter, track applications, manage profile with skills
- **Employers**: Register, create company profile, post jobs, manage listings, review and shortlist applicants
- **Admins**: View platform analytics, manage user status (activate/suspend), job management

## User preferences

- Brand: KenyaJobs by Emmanuel Mutinda (emj5107@gmail.com, +254716390672)
- Colors: Primary #006400 (Kenya Green), Secondary #111827, Accent #F59E0B
- Fonts: Poppins (headings), Inter (body)
- All 47 Kenyan counties for location filtering

## Gotchas

- Routes `/api/employer/jobs` and `/api/jobs/:id/applicants` are both served from `artifacts/api-server/src/routes/jobs.ts`
- Run `pnpm --filter @workspace/db run push` after any schema changes before restarting the API server
- The `enrichApplication` helper is exported from `routes/applications.ts` and re-used in `routes/jobs.ts`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
