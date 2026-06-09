import { Router } from "express";
import { db, applicationsTable, jobsTable, companiesTable, usersTable } from "@workspace/db";
import { eq, and, desc, count, gte } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";
import { CATEGORIES } from "./categories-counties";

const router = Router();

// GET /api/dashboard/seeker
router.get("/seeker", requireAuth, async (req: AuthRequest, res) => {
  try {
    const apps = await db.select().from(applicationsTable).where(eq(applicationsTable.seekerId, req.userId!));
    const total = apps.length;
    const pending = apps.filter(a => a.status === "pending").length;
    const shortlisted = apps.filter(a => a.status === "shortlisted").length;
    const rejected = apps.filter(a => a.status === "rejected").length;

    const recentApps = await db
      .select({ app: applicationsTable, jobTitle: jobsTable.title, companyId: jobsTable.companyId })
      .from(applicationsTable)
      .leftJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
      .where(eq(applicationsTable.seekerId, req.userId!))
      .orderBy(desc(applicationsTable.createdAt))
      .limit(5);

    const enrichedRecent = await Promise.all(recentApps.map(async r => {
      let companyName: string | null = null;
      if (r.companyId) {
        const [c] = await db.select({ name: companiesTable.name }).from(companiesTable).where(eq(companiesTable.id, r.companyId));
        companyName = c?.name || null;
      }
      const [seeker] = await db.select({ fullName: usersTable.fullName, email: usersTable.email }).from(usersTable).where(eq(usersTable.id, r.app.seekerId));
      return { ...r.app, jobTitle: r.jobTitle || null, companyName, seekerName: seeker?.fullName || null, seekerEmail: seeker?.email || null, createdAt: r.app.createdAt.toISOString() };
    }));

    const recommendedRows = await db
      .select({ job: jobsTable, companyName: companiesTable.name, companyLogoUrl: companiesTable.logoUrl })
      .from(jobsTable)
      .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
      .where(eq(jobsTable.status, "published"))
      .orderBy(desc(jobsTable.createdAt))
      .limit(4);
    const recommendedJobs = recommendedRows.map(r => ({ ...r.job, companyName: r.companyName || "", companyLogoUrl: r.companyLogoUrl, createdAt: r.job.createdAt.toISOString() }));

    res.json({ totalApplications: total, pendingApplications: pending, shortlistedApplications: shortlisted, rejectedApplications: rejected, recentApplications: enrichedRecent, recommendedJobs });
  } catch (err) {
    logger.error({ err }, "Seeker dashboard error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/dashboard/employer
router.get("/employer", requireAuth, async (req: AuthRequest, res) => {
  try {
    const companies = await db.select().from(companiesTable).where(eq(companiesTable.ownerId, req.userId!));
    if (companies.length === 0) {
      return res.json({ totalJobs: 0, activeJobs: 0, totalApplicants: 0, shortlisted: 0, applicationsByStatus: [], recentApplicants: [] });
    }
    const companyId = companies[0].id;
    const allJobs = await db.select().from(jobsTable).where(eq(jobsTable.companyId, companyId));
    const activeJobs = allJobs.filter(j => j.status === "published").length;
    const jobIds = allJobs.map(j => j.id);

    if (jobIds.length === 0) {
      return res.json({ totalJobs: allJobs.length, activeJobs, totalApplicants: 0, shortlisted: 0, applicationsByStatus: [], recentApplicants: [] });
    }

    const allApps = await db.select().from(applicationsTable);
    const myApps = allApps.filter(a => jobIds.includes(a.jobId));
    const shortlisted = myApps.filter(a => a.status === "shortlisted").length;
    const statuses = ["pending", "shortlisted", "rejected", "approved", "interview_scheduled"];
    const applicationsByStatus = statuses.map(s => ({ label: s.replace("_", " "), count: myApps.filter(a => a.status === s).length }));

    const recentRows = await db
      .select({ app: applicationsTable, jobTitle: jobsTable.title })
      .from(applicationsTable)
      .leftJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
      .where(eq(jobsTable.companyId, companyId))
      .orderBy(desc(applicationsTable.createdAt))
      .limit(5);

    const recentApplicants = await Promise.all(recentRows.map(async r => {
      const [seeker] = await db.select({ fullName: usersTable.fullName, email: usersTable.email }).from(usersTable).where(eq(usersTable.id, r.app.seekerId));
      return { ...r.app, jobTitle: r.jobTitle || null, companyName: companies[0].name, seekerName: seeker?.fullName || null, seekerEmail: seeker?.email || null, createdAt: r.app.createdAt.toISOString() };
    }));

    res.json({ totalJobs: allJobs.length, activeJobs, totalApplicants: myApps.length, shortlisted, applicationsByStatus, recentApplicants });
  } catch (err) {
    logger.error({ err }, "Employer dashboard error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/dashboard/admin
router.get("/admin", requireAuth, async (req: AuthRequest, res) => {
  try {
    const allUsers = await db.select().from(usersTable);
    const allJobs = await db.select().from(jobsTable);
    const allApps = await db.select().from(applicationsTable);

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newUsersThisMonth = allUsers.filter(u => u.createdAt >= startOfMonth).length;
    const newJobsThisMonth = allJobs.filter(j => j.createdAt >= startOfMonth).length;

    const categoryBreakdown = CATEGORIES.map(c => ({
      label: c.name,
      count: allJobs.filter(j => j.category === c.slug || j.category === c.name).length,
    })).filter(c => c.count > 0).slice(0, 8);

    const countyMap: Record<string, number> = {};
    for (const j of allJobs) {
      if (j.county) countyMap[j.county] = (countyMap[j.county] || 0) + 1;
    }
    const countyBreakdown = Object.entries(countyMap).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count).slice(0, 8);

    res.json({
      totalUsers: allUsers.length,
      totalSeekers: allUsers.filter(u => u.role === "seeker").length,
      totalEmployers: allUsers.filter(u => u.role === "employer").length,
      totalJobs: allJobs.length,
      totalApplications: allApps.length,
      newUsersThisMonth,
      newJobsThisMonth,
      categoryBreakdown,
      countyBreakdown,
    });
  } catch (err) {
    logger.error({ err }, "Admin dashboard error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
