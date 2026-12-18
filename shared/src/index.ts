import {z} from "zod";

export const ROLES = ['ADMIN', 'MEMBER'] as const;
export type Role = (typeof ROLES)[number];
export const RoleSchema = z.enum(ROLES);

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const STATUSES = ['BACKLOG', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'] as const;
export type Status = (typeof STATUSES)[number];

export const PrioritySchema = z.enum(PRIORITIES);
export const StatusSchema = z.enum(STATUSES);

export interface AuthUser {
	id: string;
	email: string;
	name: string;
	role: Role;
}

export interface AuthResponse {
	token: string;
	user: AuthUser;
}

export const RegisterSchema = z.object({
	name: z
		.string({required_error: "Name is required"})
		.trim()
		.min(2, "Name must be atleast 2 characters")
		.max(100, "Name must be atleast 100 characters"),
	email: z
		.string({required_error: "Email is required"})
		.trim()
		.toLowerCase()
		.email("Valid email is required"),
	password: z
		.string({required_error: "Password is required"})
		.min(8, "Password must be atleast 8 characters")
		.max(128, "Password must be atleast 128 characters")
})

export const LoginSchema = z.object({
	email: z
		.string({required_error: "Email is required"})
		.trim()
		.toLowerCase()
		.email("Valid email is required"),
	password: z
		.string({required_error: "Password is required"})
		.min(1, "Password is required")
})

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

export interface Issue {
	id: string;
	title: string;
	description?: string | null;
	priority: Priority;
	status: Status;
	projectId: string;
	reporterId: string;
	assigneeId?: string | null;
	createdAt: string;
	updatedAt?: string;
}

export const CreateIssueSchema =  z.object({
	title: z
		.string({required_error: "Title is required"})
		.trim()
		.min(3, "Title must be atleast 3 characters")
		.max(100, "Title must be atmost 100 characters"),
	description: z
		.string()
		.trim()
		.max(1000, "Description must be atmost 1000 characters")
		.optional()
		.nullable()
		.transform((val) => (val && val.length > 0 ? val : null)),
	priority: PrioritySchema.default('MEDIUM'),
	status: StatusSchema.optional(),
	projectId: z.string().trim().min(1, "Project Id is required").optional(),
	assigneeId: z.string().trim().min(1).nullable().optional()
});

export const UpdateIssueSchema = z.object({
	title: z
		.string()
		.trim()
		.min(3, "Title must be atleast 3 characters")
		.max(100, "Title must be atmost 100 characters"),
	description: z
		.string()
		.trim()
		.max(1000, "Description must be atmost 1000 characters")
		.optional()
		.nullable()
		.transform((val) => (val === undefined ? undefined : val && val.length > 0 ? val : null)),
	priority: PrioritySchema.optional(),
	status: StatusSchema.optional(),
	assigneeId: z.string().trim().min(1).nullable().optional()
})
.refine((data) => Object.keys(data).length > 0 , {
	message: "Atleast one field must be provided for update"
});

export type CreateIssueInput = z.infer<typeof CreateIssueSchema>;
export type UpdateIssueInput = z.infer<typeof UpdateIssueSchema>;

export interface Project {
	id: string;
	name: string;
	key: string;
	description?: string | null;
	createdAt: string;
	updatedAt?: string;
}

export const CreateProjectSchema = z.object({
	name: z
		.string({required_error: "Project name is required"})
		.trim()
		.min(2, "Project name must be atleast 2 characters")
		.max(100, "Project name must be atmost 100 characterts"),
	key: z
		.string({required_error: "Project key is required"})
		.trim()
		.toUpperCase()
		.regex(/^[A-Z0-9_-]{2,12}$/, "Key must be 2-12 uppercase letters/numbers"),
	description: z
		.string()
		.trim()
		.max(1000, "Project description must be atmost 1000 characters")
		.optional()
		.nullable()
		.transform((val) => (val && val.length > 0 ? val : null))
})

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;