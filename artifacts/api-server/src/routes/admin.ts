import { Router } from "express";
import { db, usersTable, jobsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

// GET /api/admin/users
router.get("/users", requireAuth, requireRole("admin"), async (_req, res) => {
  try {
    const users = await db.select().from(usersTable);
    res.json(users.map(u => {
      const { passwordHash: _, ...safe } = u;
      return { ...safe, createdAt: u.createdAt.toISOString() };
    }));
  } catch (err) {
    logger.error({ err }, "Admin list users error");
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH /api/admin/users/:id/status
router.patch("/users/:id/status", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;
    const [updated] = await db.update(usersTable).set({ status }).where(eq(usersTable.id, parseInt(req.params.id))).returning();
    const { passwordHash: _, ...safe } = updated;
    res.json({ ...safe, createdAt: updated.createdAt.toISOString() });
  } catch (err) {
    logger.error({ err }, "Admin update user status error");
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH /api/admin/jobs/:id/status
router.patch("/jobs/:id/status", requireAuth, requireRole("admin"), async (req: AuthRequest, res) => {
  try {
    const { status } = req.body;
    const [job] = await db.update(jobsTable).set({ status }).where(eq(jobsTable.id, parseInt(req.params.id))).returning();
    res.json({ ...job, createdAt: job.createdAt.toISOString() });
  } catch (err) {
    logger.error({ err }, "Admin update job status error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
