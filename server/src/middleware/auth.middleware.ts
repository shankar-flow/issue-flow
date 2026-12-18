import { NextFunction, Request, Response } from "express";
import type { Role } from "@issue-flow/shared";
import { verifyAuthToken, type jwtPayload } from "../utils/jwt.js";

declare global {
	namespace Express{
		interface Request{
			user?: jwtPayload;
		}
	}
}

export function requireAuth(
	req: Request,
	res: Response,
	next: NextFunction
): void {
	const authHeader = req.header("Authorization");
	if(!authHeader || !authHeader.startsWith("Bearer ")) {
		res.status(401).json({ error: "Missing or malformed authorization header" });
		return;
	}
	const token = authHeader.slice("Bearer ".length).trim();
	if (!token) {
		res.status(401).json({ error: "Authorization token is required" } );
		return;
	}

	try {
		const payload = verifyAuthToken(token);
		req.user = payload;
		next();
	} catch {
		res.status(401).json({ error: "Invalid or expired Authorization token"});
	}
}

export function requireRole(...allowedRoles: Role[]) {
	return (req:Request, res:Response, next: NextFunction):void => {
		if (!req.user) {
			res.status(401).json({ error: "Authentication required" });
			return;
		}

		if (!allowedRoles.includes(req.user.role)) {
			res.status(403).json({
				error: "Forbidden: insufficient role permissions"
			});
			return;
		}

		next();
	};
}