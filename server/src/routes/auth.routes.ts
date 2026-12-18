//server/src/routes/auth.routes.ts
import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { LoginSchema, RegisterSchema } from '@issue-flow/shared';
import { prisma } from '../db.js';
import { signAuthToken } from '../utils/jwt.js'

const router = Router();
const SALT_ROUNDS = 10;

router.post("/register", async(req: Request, res: Response) => {
	const parsed = RegisterSchema.safeParse(req.body);
	if (!parsed.success) {
		res.status(400).json({
			error: "Validation failed",
			details: parsed.error.flatten().fieldErrors
		});
		return;
	}

	const { name, email, password} = parsed.data;

	try {
		const existing = await prisma.user.findUnique({ where: { email } });
		if (existing) {
			res.status(409).json({error: "An account with this email already exists"});
			return;
		}

		const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

		const user = await prisma.user.create({
			data: {
				name,
				email,
				passwordHash,
				role: "MEMBER"
			},
			select: {
				id: true,
				email: true,
				name: true,
				role: true
			}
		})

		const token = signAuthToken({ userId: user.id, role: user.role});
		res.status(201).json({ token, user })
	} catch (err) {
		console.error("POST /api/auth/register error: ", err);
		res.status(500).json({ error: "Failed to register user" });
	}
});

router.post("/login", async (req: Request, res: Response) => {
	const parsed = LoginSchema.safeParse(req.body);
	if (!parsed.success) {
		res.status(400).json({
			error: "Validation failed",
			details: parsed.error.flatten().fieldErrors
		});
		return;
	}

	const { email, password} = parsed.data;

	try {
		const user = await prisma.user.findUnique({ where: { email: email } });
		if(!user) {
			res.status(401).json({ error: "Invalid email or password" });
			return;
		}

		const isBcryptHash = /^\$2[aby]\$\d{2}\$/.test(user.passwordHash);
		const passwordValid = isBcryptHash
			? await bcrypt.compare(password, user.passwordHash)
			: false;

		if (!passwordValid) {
			res.status(401).json({ error: "Invalid email or password" });
			return;
		}

		const token = signAuthToken({ userId: user.id, role: user.role });
		res.json({
			token,
			user: {
				id: user.id,
				email: user.email,
				name: user.name,
				role: user.role
			}
		});
	} catch (err) {
		console.error("POST /api/auth/login error: ", err);
		res.status(500).json({ error: "Failed to authenticate user"});
	}
});

export default router;