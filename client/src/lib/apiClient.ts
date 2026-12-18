import { AUTH_STORAGE_KEY } from "../context/AuthContext";

const API_BASE_URL =
	import.meta.env.VITE_API_URL || "http://localhost:5000";

let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
	unauthorizedHandler = handler;
}

function getStoredToken(): string | null {
	try {
		const raw = localStorage.getItem(AUTH_STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as { token?: unknown };
		return typeof parsed.token === "string" && parsed.token.length > 0
			? parsed.token
			: null;
	} catch {
		return null;
	}
}

export class ApiError extends Error {
	status: number;
	details?: Record<string, string[] | undefined>;

	constructor (
		message: string,
		status: number,
		details?: Record<string, string[] | undefined>
	) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.details = details;
	}
}

interface ApiRequestOptions extends Omit<RequestInit, "body"> {
	body?: unknown;
	skipAuth?: Boolean;
}

export async function apiClient<T>(
	endpoint: String,
	options: ApiRequestOptions = {}
): Promise<T> {
	const { body, skipAuth = false, headers: customHeaders, ...rest } = options;

	const headers = new Headers(customHeaders);

	if (body !== undefined && !headers.has("Content-Type")) {
		headers.set("Content-Type" , "application/json");
	}

	if (!skipAuth) {
		const token = getStoredToken();
		if (token) {
			headers.set("Authorization", `Bearer ${token}`);
		}
	}

	const response = await fetch(`${API_BASE_URL}${endpoint}`, {
		...rest,
		headers,
		body: body !== undefined ? JSON.stringify(body) : undefined
	})

	if (response.status === 401 && !skipAuth) {
		localStorage.removeItem(AUTH_STORAGE_KEY);
		unauthorizedHandler?.();
		throw new ApiError("Session expired. Please log in again", 401)
	}

	const isJson = response.headers
		.get("Content-Type")
		?.includes("application/json");
	const payload = isJson ? await response.json() : null;

	if (!response.ok) {
		const message =
			payload && typeof payload.error === "string"
			? payload.error
			: `Request failed with error ${response.status}`;

		const details =
			payload && typeof payload.details === "object"
			? (payload.details as Record<string, string[] | undefined>)
			: undefined;

		throw new ApiError(message, response.status, details);
	}

	return payload as T;
}