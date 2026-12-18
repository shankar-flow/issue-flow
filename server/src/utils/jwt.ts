//server/src/utils/jwt.ts

import "dotenv/config";
import jwt, { type SignOptions} from "jsonwebtoken";
import type { Role } from "@issue-flow/shared";

export interface jwtPayload {
	userId: string;
	role: Role;
}

function getJwtSecret(): string {
	const secret = process.env.JWT_SECRET;
	if (!secret) {
		throw new Error("JWT_SECRET environment variable is not set");
	}
	return secret;
}

export function signAuthToken(payload: jwtPayload): string {
	const expiresIn = (process.env.JWT_EXPIRES_IN || "7d") as SignOptions['expiresIn'];
	return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyAuthToken(token: string): jwtPayload {
	const decoded = jwt.verify(token, getJwtSecret());
	if (
		typeof decoded !== 'object'	||
		decoded === null ||
		typeof decoded.userId !== 'string' ||
		(decoded.role !== 'ADMIN' && decoded.role !== 'MEMBER')
	) {
		throw new Error("Invalid token payload");
	}
	return {
		userId: decoded.userId,
		role: decoded.role
	}
}