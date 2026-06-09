---
name: Seed script dependencies
description: How to properly set up @workspace/scripts to run DB seed scripts
---

The `scripts` package needs `drizzle-orm` and `pg` as direct dependencies (not inherited from @workspace/db) because tsx resolves imports from the package's own node_modules.

**Rule:** In `scripts/package.json`, add:
```json
"dependencies": {
  "@workspace/db": "workspace:*",
  "drizzle-orm": "catalog:",
  "pg": "^8.20.0"
},
"devDependencies": {
  "@types/pg": "^8.20.0"
}
```

**Why:** pnpm workspaces don't hoist all transitive deps into every package's node_modules. `@types/pg` is NOT in the catalog (only `@types/node`, `tsx`, etc. are).
