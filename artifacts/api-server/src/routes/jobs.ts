import { Router } from "express";
import { db, jobsTable, companiesTable, applicationsTable, usersTable } from "@workspace/db";
import { eq, and, desc, count, ilike } from "drizzle-orm";
import { gte, lte } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";
import { enrichApplication } from "./applications";

const router = Router();

// GET /api/jobs
router.get("/", async (req, res) => {
  try {
    const { search, county, category, jobType, experienceLevel, salaryMin, salaryMax } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const conditions: any[] = [eq(jobsTable.status, "published")];
    if (search) conditions.push(ilike(jobsTable.title, `%${search}%`));
    if (county && county !== "all") conditions.push(eq(jobsTable.county, county as string));
    if (category && category !== "all") conditions.push(eq(jobsTable.category, category as string));
    if (jobType && jobType !== "all") conditions.push(eq(jobsTable.jobType, jobType as string));
    if (experienceLevel && experienceLevel !== "all") conditions.push(eq(jobsTable.experienceLevel, experienceLevel as string));
    if (salaryMin) conditions.push(gte(jobsTable.salaryMin, parseInt(salaryMin as string)));
    if (salaryMax) conditions.push(lte(jobsTable.salaryMax, parseInt(salaryMax as string)));

    const whereClause = conditions.length === 1 ? conditions[0] : and(...conditions);

    const rows = await db
      .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl })
      .from(jobsTable)
      .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
      .where(whereClause)
      .orderBy(desc(jobsTable.isFeatured), desc(jobsTable.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db.select({ total: count() }).from(jobsTable).where(whereClause);
    const jobs = rows.map(r => ({ ...r.job, companyName: r.companyName || "", companyLogoUrl: r.companyLogoUrl || null, createdAt: r.job.createdAt.toISOString() }));
    res.json({ jobs, total: Number(total), page, limit });
  } catch (err) {
    logger.error({ err }, "List jobs error");
    res.status(500).json({ error: "Failed to list jobs" });
  }
});

// GET /api/jobs/featured
router.get("/featured", async (_req, res) => {
  try {
    let rows = await db
      .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl })
      .from(jobsTable)
      .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
      .where(and(eq(jobsTable.status, "published"), eq(jobsTable.isFeatured, true)))
      .orderBy(desc(jobsTable.createdAt))
      .limit(6);

    if (rows.length < 6) {
      rows = await db
        .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl })
        .from(jobsTable)
        .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
        .where(eq(jobsTable.status, "published"))
        .orderBy(desc(jobsTable.createdAt))
        .limit(6);
    }
    res.json(rows.map(r => ({ ...r.job, companyName: r.companyName || "", companyLogoUrl: r.companyLogoUrl, createdAt: r.job.createdAt.toISOString() })));
  } catch (err) {
    logger.error({ err }, "Featured jobs error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/employer/jobs
router.get("/employer/jobs", requireAuth, async (req: AuthRequest, res) => {
  try {
    const companies = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.userId!));
    if (companies.length === 0) return res.json([]);
    const jobs = await db
      .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl })
      .from(jobsTable)
      .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
      .where(eq(jobsTable.companyId, companies[0].id))
      .orderBy(desc(jobsTable.createdAt));
    res.json(jobs.map(r => ({ ...r.job, companyName: r.companyName || "", companyLogoUrl: r.companyLogoUrl, createdAt: r.job.createdAt.toISOString() })));
  } catch (err) {
    logger.error({ err }, "Employer jobs error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/jobs/:id/applicants (for employer)
router.get("/:id/applicants", requireAuth, async (req: AuthRequest, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const apps = await db.select().from(applicationsTable).where(eq(applicationsTable.jobId, jobId)).orderBy(desc(applicationsTable.createdAt));
    const enriched = await Promise.all(apps.map(enrichApplication));
    res.json(enriched);
  } catch (err) {
    logger.error({ err }, "Job applicants error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/jobs/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [row] = await db
      .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl })
      .from(jobsTable)
      .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
      .where(eq(jobsTable.id, id));
    if (!row) return res.status(404).json({ error: "Job not found" });
    await db.update(jobsTable).set({ viewCount: (row.job.viewCount || 0) + 1 }).where(eq(jobsTable.id, id));
    res.json({ ...row.job, companyName: row.companyName || "", companyLogoUrl: row.companyLogoUrl, createdAt: row.job.createdAt.toISOString() });
  } catch (err) {
    logger.error({ err }, "Get job error");
    res.status(500).json({ error: "Failed" });
  }
});

// POST /api/jobs/:id/apply
router.post("/:id/apply", requireAuth, async (req: AuthRequest, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const seekerId = req.userId!;
    const existing = await db.select().from(applicationsTable).where(and(eq(applicationsTable.jobId, jobId), eq(applicationsTable.seekerId, seekerId)));
    if (existing.length > 0) return res.status(400).json({ error: "Already applied" });
    const { coverLetter, cvUrl } = req.body;
    const [app] = await db.insert(applicationsTable).values({ jobId, seekerId, coverLetter: coverLetter || null, cvUrl: cvUrl || null, status: "pending" }).returning();
    const [curJob] = await db.select({ applicationCount: jobsTable.applicationCount }).from(jobsTable).where(eq(jobsTable.id, jobId));
    await db.update(jobsTable).set({ applicationCount: (curJob?.applicationCount || 0) + 1 }).where(eq(jobsTable.id, jobId));
    res.status(201).json(await enrichApplication(app));
  } catch (err) {
    logger.error({ err }, "Apply error");
    res.status(500).json({ error: "Failed to apply" });
  }
});

// POST /api/jobs
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const company = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.userId!));
    if (company.length === 0) return res.status(400).json({ error: "Create a company profile first" });
    const { title, county, category, jobType, experienceLevel, description, requirements, salaryMin, salaryMax, applicationDeadline, location } = req.body;
    const [job] = await db.insert(jobsTable).values({
      title, companyId: company[0].id, county, location: location || null, category, jobType,
      experienceLevel: experienceLevel || "mid", description: description || null, requirements: requirements || null,
      salaryMin: salaryMin ? parseInt(salaryMin) : null, salaryMax: salaryMax ? parseInt(salaryMax) : null,
      applicationDeadline: applicationDeadline || null, status: "published",
    }).returning();
    const [row] = await db.select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl }).from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id)).where(eq(jobsTable.id, job.id));
    res.status(201).json({ ...row.job, companyName: row.companyName || "", companyLogoUrl: row.companyLogoUrl, createdAt: row.job.createdAt.toISOString() });
  } catch (err) {
    logger.error({ err }, "Create job error");
    res.status(500).json({ error: "Failed to create job" });
  }
});

// PATCH /api/jobs/:id
router.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates: Record<string, unknown> = {};
    const allowed = ["title", "county", "location", "category", "jobType", "experienceLevel", "description", "requirements", "salaryMin", "salaryMax", "applicationDeadline", "status", "isFeatured"];
    for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];
    const [updated] = await db.update(jobsTable).set(updates).where(eq(jobsTable.id, id)).returning();
    const [row] = await db.select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl }).from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id)).where(eq(jobsTable.id, updated.id));
    res.json({ ...row.job, companyName: row.companyName || "", companyLogoUrl: row.companyLogoUrl, createdAt: row.job.createdAt.toISOString() });
  } catch (err) {
    logger.error({ err }, "Update job error");
    res.status(500).json({ error: "Failed" });
  }
});

// DELETE /api/jobs/:id
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.delete(jobsTable).where(eq(jobsTable.id, parseInt(req.params.id)));
    res.json({ message: "Job deleted" });
  } catch (err) {
    logger.error({ err }, "Delete job error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
