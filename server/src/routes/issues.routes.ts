// server/src/routes/issues.routes.ts
import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { CreateIssueSchema } from "@issue-flow/shared";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

//All issues endpoints require authentication
router.use(requireAuth);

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
  if (!req.user) {
    res.status(401).json({ error: "Authentication required"});
    return;
  }

  const parsed = CreateIssueSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Validation failed",
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    let targetProjectId = parsed.data.projectId;

    if (targetProjectId) {
      const project = await prisma.project.findUnique({
        where: { id: targetProjectId }
      });
      if (!project) {
        res.status(404).json({ error: "Specified Project does not exist" });
        return;
      }
    } else {
      const defaultProject = await prisma.project.findFirst({
        orderBy: { createdAt: "asc"}
      });
      if (!defaultProject)  {
        res.status(400).json({ error: "No project found. Create a project first before logging any issues" });
        return;
      }
      targetProjectId = defaultProject.id;
    }

    const created = await prisma.issue.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        priority: parsed.data.priority,
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        projectId: targetProjectId,
        reporterId: req.user.userId,
        ...(parsed.data.assigneeId !== undefined
          ? { assigneeId: parsed.data.assigneeId }
          : {})
      },
    });
    res.status(201).json({ data: created });
  } catch (err) {
    console.error("POST /api/issues error:", err);
    res.status(500).json({ error: "Failed to create issue" });
  }
});

//DELETE /api/issues/:id -> ADMIN only issue deletion
router.delete(
  "/:id",
  requireRole("ADMIN"),
  async (req: Request, res: Response) => {
    const issueId = String(req.params.id);

    try {
      const existing = await prisma.issue.findUnique({ where: { id: issueId } });
      if (!existing) {
        res.status(404).json({ error: "Issue not found"});
        return;
      }

      await prisma.issue.delete({ where: { id: issueId } });
      res.status(200).json({ deletedId: issueId });
    } catch (err) {
      console.log("DELETE /api/issues/:id error: ", err);
      res.status(500).json({ error: "Failed to delete issue" });
    }
  }
);

export default router;