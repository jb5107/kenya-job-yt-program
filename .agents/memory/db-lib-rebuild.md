---
name: DB lib rebuild after schema changes
description: Steps required after adding new Drizzle schema files to @workspace/db
---

**Rule:** After adding new schema files (e.g., savedJobs.ts, notifications.ts) and updating schema/index.ts, you MUST run:
```
pnpm run typecheck:libs
```
before the API server will see the new exported table types in `@workspace/db`.

**Why:** The API server imports compiled declarations from `lib/db/dist/`. New schema exports are invisible until tsc --build regenerates the .d.ts files. The runtime esbuild also reads source but TypeScript errors will appear without the rebuild.

**How to apply:** Any time a new table is added to lib/db/src/schema/, run typecheck:libs before restarting the API server workflow.
