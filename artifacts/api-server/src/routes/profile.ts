import { Router } from "express";
import { db, profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

// GET /api/profile
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.userId, req.userId!));
    if (!profile) {
      const [created] = await db.insert(profilesTable).values({ userId: req.userId!, skills: [] }).returning();
      return res.json({ ...created, userId: created.userId });
    }
    res.json({ ...profile, userId: profile.userId });
  } catch (err) {
    logger.error({ err }, "Get profile error");
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH /api/profile
router.patch("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const updates: Record<string, unknown> = {};
    const allowed = ["headline", "summary", "location", "county", "skills", "linkedinUrl", "githubUrl", "websiteUrl", "cvUrl", "experienceYears", "educationLevel"];
    for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];

    const [existing] = await db.select().from(profilesTable).where(eq(profilesTable.userId, req.userId!));
    if (!existing) {
      const [created] = await db.insert(profilesTable).values({ userId: req.userId!, ...updates, skills: updates.skills as string[] || [] }).returning();
      return res.json({ ...created, userId: created.userId });
    }
    const [updated] = await db.update(profilesTable).set(updates).where(eq(profilesTable.userId, req.userId!)).returning();
    res.json({ ...updated, userId: updated.userId });
  } catch (err) {
    logger.error({ err }, "Update profile error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
