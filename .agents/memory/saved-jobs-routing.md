---
name: Saved jobs route ordering
description: Express route ordering for /jobs/saved vs /jobs/:id
---

**Rule:** In `artifacts/api-server/src/routes/index.ts`, mount `/jobs/saved` router BEFORE the main `/jobs` router:
```typescript
router.use("/jobs/saved", savedJobsRouter);
router.use("/jobs", jobsRouter);
```

**Why:** Express matches routes in registration order. If `/jobs` (with `:id` param) is registered first, `/jobs/saved` gets matched as id="saved" and never reaches the savedJobs router.
