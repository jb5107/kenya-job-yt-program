import { pgTable, serial, integer, timestamp, unique } from "drizzle-orm/pg-core";

export const savedJobsTable = pgTable("saved_jobs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  jobId: integer("job_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [unique().on(t.userId, t.jobId)]);

export type SavedJob = typeof savedJobsTable.$inferSelect;
