import { Router } from "express";
import { db, applicationsTable, jobsTable, companiesTable, usersTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

export async function enrichApplication(app: typeof applicationsTable.$inferSelect) {
  const [job] = await db.select({ title: jobsTable.title, companyId: jobsTable.companyId, id: jobsTable.id }).from(jobsTable).where(eq(jobsTable.id, app.jobId));
  let companyName: string | null = null;
  if (job?.companyId) {
    const [comp] = await db.select({ name: companiesTable.name }).from(companiesTable).where(eq(companiesTable.id, job.companyId));
    companyName = comp?.name || null;
  }
  const [seeker] = await db.select({ fullName: usersTable.fullName, email: usersTable.email }).from(usersTable).where(eq(usersTable.id, app.seekerId));
  return {
    ...app,
    jobTitle: job?.title || null,
    companyName,
    seekerName: seeker?.fullName || null,
    seekerEmail: seeker?.email || null,
    createdAt: app.createdAt.toISOString(),
  };
}

// GET /api/applications — my applications (seeker)
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const apps = await db.select().from(applicationsTable).where(eq(applicationsTable.seekerId, req.userId!)).orderBy(desc(applicationsTable.createdAt));
    const enriched = await Promise.all(apps.map(enrichApplication));
    res.json(enriched);
  } catch (err) {
    logger.error({ err }, "List applications error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/applications/:id
router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, parseInt(req.params.id)));
    if (!app) return res.status(404).json({ error: "Not found" });
    res.json(await enrichApplication(app));
  } catch (err) {
    logger.error({ err }, "Get application error");
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH /api/applications/:id
router.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { status, notes } = req.body;
    const updates: Record<string, unknown> = {};
    if (status) updates.status = status;
    if (notes) updates.notes = notes;
    const [updated] = await db.update(applicationsTable).set(updates).where(eq(applicationsTable.id, parseInt(req.params.id))).returning();
    res.json(await enrichApplication(updated));
  } catch (err) {
    logger.error({ err }, "Update application error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
