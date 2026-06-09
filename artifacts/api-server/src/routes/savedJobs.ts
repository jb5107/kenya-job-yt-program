import { Router } from "express";
import { db, savedJobsTable, jobsTable, companiesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function fmtJob(r: { job: typeof jobsTable.$inferSelect; companyName: string | null; companyLogoUrl: string | null }) {
  return { ...r.job, companyName: r.companyName || "", companyLogoUrl: r.companyLogoUrl || null, createdAt: r.job.createdAt.toISOString() };
}

// GET /api/jobs/saved
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const saved = await db
      .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl, savedAt: savedJobsTable.createdAt })
      .from(savedJobsTable)
      .leftJoin(jobsTable, eq(savedJobsTable.jobId, jobsTable.id))
      .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
      .where(eq(savedJobsTable.userId, req.userId!))
      .orderBy(desc(savedJobsTable.createdAt));

    const jobs = saved
      .filter(r => r.job !== null)
      .map(r => ({ ...fmtJob({ job: r.job!, companyName: r.companyName, companyLogoUrl: r.companyLogoUrl }), savedAt: r.savedAt.toISOString(), isSaved: true }));
    res.json(jobs);
  } catch (err) {
    logger.error({ err }, "Get saved jobs error");
    res.status(500).json({ error: "Failed" });
  }
});

// POST /api/jobs/:id/save
router.post("/:id/save", requireAuth, async (req: AuthRequest, res) => {
  try {
    const jobId = parseInt(String(req.params.id));
    const userId = req.userId!;
    const existing = await db.select().from(savedJobsTable).where(and(eq(savedJobsTable.userId, userId), eq(savedJobsTable.jobId, jobId)));
    if (existing.length > 0) {
      res.json({ saved: true, message: "Already saved" });
      return;
    }
    await db.insert(savedJobsTable).values({ userId, jobId });
    res.json({ saved: true });
  } catch (err) {
    logger.error({ err }, "Save job error");
    res.status(500).json({ error: "Failed" });
  }
});

// DELETE /api/jobs/:id/save
router.delete("/:id/save", requireAuth, async (req: AuthRequest, res) => {
  try {
    const jobId = parseInt(String(req.params.id));
    await db.delete(savedJobsTable).where(and(eq(savedJobsTable.userId, req.userId!), eq(savedJobsTable.jobId, jobId)));
    res.json({ saved: false });
  } catch (err) {
    logger.error({ err }, "Unsave job error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/jobs/saved/ids
router.get("/ids", requireAuth, async (req: AuthRequest, res) => {
  try {
    const saved = await db.select({ jobId: savedJobsTable.jobId }).from(savedJobsTable).where(eq(savedJobsTable.userId, req.userId!));
    res.json(saved.map(s => s.jobId));
  } catch (err) {
    logger.error({ err }, "Get saved ids error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
