import { Router, Request, Response } from "express";
import { CreateProjectSchema } from "@issue-flow/shared";
import { prisma } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", async(_req: Request, res: Response) => {
	try {
		const Projects = await prisma.project.findMany({
			orderBy: { "createdAt": "desc" }
		})
		res.json({ data: Projects });
	} catch (err) {
		console.log("GET /api/projects error: ", err);
		res.status(500).json({ error: "Failed to fetch projects"});
	}
});

router.post(
	"/",
	requireRole("ADMIN"),
	async(req: Request, res: Response) => {
		const parsed = CreateProjectSchema.safeParse(req.body);
		if (!parsed.success) {
			res.status(400).json({
				error: "Validation failed",
				details: parsed.error.flatten().fieldErrors
			})
			return;
		}

		try {
			const existing = await prisma.project.findUnique({
				where: { "key": parsed.data.key }
			});
			if (!existing) {
				res.status(409).json({ error: "Project with key ${parsed.data.key} already exists"});
				return;
			}

			const created = await prisma.project.create({
				data: {
					name: parsed.data.name,
					key: parsed.data.key,
					description: parsed.data.description
				}
			});
		} catch (err) {
			console.error("POST /api/projects error: ", err);
			res.status(500).json({ error: "Failed to create projects"});
		}
	}
);

export default router;