import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	useEffect,
	type ReactNode
} from "react";
import type { AuthResponse, AuthUser } from "@issue-flow/shared";
import { registerUnauthorizedHandler } from "../lib/apiClient";

const STORAGE_KEY = "issue_flow_auth";

interface StoredAuthState {
	token: String;
	user: AuthUser;
}

interface AuthContextValue {
	user: AuthUser | null;
	token: String | null;
	isAuthenticated: boolean;
	login: (auth: AuthResponse) => void;
	logout: () => void;
}

function readInitialAuthState(): StoredAuthState | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;

		const parsed = JSON.parse(raw) as Partial<StoredAuthState>;
		if (
			typeof parsed.token === "string" &&
			parsed.token.length > 0 &&
			parsed.user &&
			typeof parsed.user.id === "string" &&
			typeof parsed.user.name === "string" &&
			typeof parsed.user.email === "string" &&
			(parsed.user.role === "ADMIN" || parsed.user.role === "MEMBER" )
		) {
			return { token: parsed.token, user: parsed.user };
		}
	} catch {
		localStorage.removeItem(STORAGE_KEY);
	}
	return null;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [authState, setAuthState] = useState<StoredAuthState | null>(() =>
		readInitialAuthState()
	);

	const login = useCallback((auth: AuthResponse) => {
		const nextState: StoredAuthState = {
			token: auth.token,
			user: auth.user
		};
		localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
		setAuthState(nextState);
	}, []);

	const logout = useCallback(() => {
		localStorage.removeItem(STORAGE_KEY);
		setAuthState(null);
	}, []);

	const value = useMemo<AuthContextValue>(
		() => ({
			user: authState?.user ?? null,
			token: authState?.token ?? null,
			isAuthenticated: Boolean(authState?.user && authState?.token),
			login,
			logout
		}),
		[authState, login, logout]
	);

	useEffect(() => {
		registerUnauthorizedHandler(logout);
		return() => registerUnauthorizedHandler(null);
	}, [logout]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}

export { STORAGE_KEY as AUTH_STORAGE_KEY };