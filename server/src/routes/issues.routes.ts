// server/src/routes/issues.routes.ts
import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { createIssueSchema } from "../schemas/issue.schema.js";

const router = Router();

// GET /api/issues -> Fetch all issues ordered by newest first
router.get("/", async (_req: Request, res: Response) => {
  try {
    const issues = await prisma.issue.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ data: issues });
  } catch (err) {
    console.error("GET /api/issues error:", err);
    res.status(500).json({ error: "Failed to fetch issues" });
  }
});

// POST /api/issues -> Validate payload with Zod, then insert into PostgreSQL
router.post("/", async (req: Request, res: Response) => {
  const parsed = createIssueSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const created = await prisma.issue.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        priority: parsed.data.priority,
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
      },
    });

    res.status(201).json({ data: created });
  } catch (err) {
    console.error("POST /api/issues error:", err);
    res.status(500).json({ error: "Failed to create issue" });
  }
});

export default router;