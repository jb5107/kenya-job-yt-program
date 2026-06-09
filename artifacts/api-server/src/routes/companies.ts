import { Router } from "express";
import { db, companiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function fmt(c: typeof companiesTable.$inferSelect) {
  return { ...c, createdAt: c.createdAt.toISOString() };
}

// GET /api/companies
router.get("/", async (_req, res) => {
  try {
    const companies = await db.select().from(companiesTable);
    res.json(companies.map(fmt));
  } catch (err) {
    logger.error({ err }, "List companies error");
    res.status(500).json({ error: "Failed" });
  }
});

// GET /api/companies/:id
router.get("/:id", async (req, res) => {
  try {
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, parseInt(req.params.id)));
    if (!company) return res.status(404).json({ error: "Not found" });
    res.json(fmt(company));
  } catch (err) {
    logger.error({ err }, "Get company error");
    res.status(500).json({ error: "Failed" });
  }
});

// POST /api/companies
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, description, county, address, websiteUrl, industry, employeeCount, kraPin } = req.body;
    const [company] = await db.insert(companiesTable).values({
      name,
      ownerId: req.userId!,
      description: description || null,
      county: county || null,
      address: address || null,
      websiteUrl: websiteUrl || null,
      industry: industry || null,
      employeeCount: employeeCount || null,
      kraPin: kraPin || null,
    }).returning();
    res.status(201).json(fmt(company));
  } catch (err) {
    logger.error({ err }, "Create company error");
    res.status(500).json({ error: "Failed to create company" });
  }
});

// PATCH /api/companies/:id
router.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(req.params.id);
    const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, id));
    if (!company) return res.status(404).json({ error: "Not found" });
    if (company.ownerId !== req.userId && req.userRole !== "admin") return res.status(403).json({ error: "Forbidden" });
    const updates: Record<string, unknown> = {};
    const allowed = ["name", "description", "county", "address", "websiteUrl", "industry", "employeeCount"];
    for (const k of allowed) if (req.body[k] !== undefined) updates[k] = req.body[k];
    const [updated] = await db.update(companiesTable).set(updates).where(eq(companiesTable.id, id)).returning();
    res.json(fmt(updated));
  } catch (err) {
    logger.error({ err }, "Update company error");
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
