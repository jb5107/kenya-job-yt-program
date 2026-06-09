import { Router } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function fmt(n: typeof notificationsTable.$inferSelect) {
  return { ...n, createdAt: n.createdAt.toISOString() };
}

// GET /api/notifications
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await db.select().from(notificationsTable).where(eq(notificationsTable.userId, req.userId!)).orderBy(desc(notificationsTable.createdAt)).limit(50);
    res.json(notes.map(fmt));
  } catch (err) {
    logger.error({ err }, "Get notifications error");
    res.status(500).json({ error: "Failed" });
  }
});

// PATCH /api/notifications/read — mark all as read
router.patch("/read", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.userId, req.userId!));
    res.json({ ok: true });
  } catch (err) {
    logger.error({ err }, "Mark notifications read error");
    res.status(500).json({ error: "Failed" });
  }
});

export async function createNotification(userId: number, title: string, message: string, type = "info", relatedId?: number) {
  try {
    await db.insert(notificationsTable).values({ userId, title, message, type, relatedId: relatedId ?? null });
  } catch {}
}

export default router;
