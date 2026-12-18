import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LoginSchema, type AuthResponse } from "@issue-flow/shared";
import { useAuth } from "../context/AuthContext";
import { apiClient, ApiError } from "../lib/apiClient";

const DEMO_ACCOUNTS = [
  {
    label: "Login as Demo Admin",
    roleHint: "ADMIN",
    email: "admin@issueflow.dev",
    password: "DemoPass123!",
  },
  {
    label: "Login as Demo Developer",
    roleHint: "MEMBER",
    email: "member@issueflow.dev",
    password: "DemoPass123!",
  },
] as const;

export function LoginPage() {
	const { isAuthenticated, login } = useAuth();

	const navigate = useNavigate();
	const location = useLocation();
	const redirectTo =
		(location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/issues";

	const [email, setEmail] = useState("");
	const [password,setPassword] = useState("");
	const [fieldErrors, setFieldErrors] = useState<
		Record<string, string[] | undefined>
	>({});
	const [formError, setFormError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	if (isAuthenticated) {
		return <Navigate to={redirectTo} replace />;
	}

	const authenticate = async (rawEmail: string, rawPassword: string) => {
		setFieldErrors({});
		setFormError(null);

		const parsed = LoginSchema.safeParse({
			email: rawEmail,
			password: rawPassword
		});

		if (!parsed.success) {
			setFieldErrors(parsed.error.flatten().fieldErrors);
			return;
		}

		setIsSubmitting(true);
		try {
			const auth = await apiClient<AuthResponse>("/api/auth/login", {
				method: "POST",
				body: parsed.data,
				skipAuth: true
			});
			login(auth);
			navigate(redirectTo, { replace: true });
		} catch (err) {
			if (err instanceof ApiError) {
				setFormError(err.message);
				if (err.details) setFieldErrors(err.details);
			} else {
				setFormError("Unable to reach authentication server");
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		await authenticate(email, password);
	};

	return (
	    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
	      <div className="w-full max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
	        <div>
	          <h1 className="text-2xl font-bold text-slate-900">Issue-Flow</h1>
	          <p className="mt-1 text-sm text-slate-600">
	            Sign in to access engineering projects and incident workflows
	          </p>
	        </div>

	        {/* One-Click Demo Login Section */}
	        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
	          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
	            One-Click Demo Login
	          </p>
	          <div className="grid gap-2 sm:grid-cols-2">
	            {DEMO_ACCOUNTS.map((demo) => (
	              <button
	                key={demo.email}
	                type="button"
	                disabled={isSubmitting}
	                onClick={() => authenticate(demo.email, demo.password)}
	                className="flex flex-col items-start rounded-md border border-slate-300 bg-white px-3 py-2 text-left transition hover:border-slate-900 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
	              >
	                <span className="text-xs font-semibold text-slate-900">
	                  {demo.label}
	                </span>
	                <span className="font-mono text-[11px] text-slate-500">
	                  Role: {demo.roleHint}
	                </span>
	              </button>
	            ))}
	          </div>
	        </div>

	        <form onSubmit={handleSubmit} className="space-y-4">
	          {formError && (
	            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
	              {formError}
	            </p>
	          )}

	          <div>
	            <label
	              htmlFor="login-email"
	              className="mb-1 block text-xs font-medium text-slate-700"
	            >
	              Email
	            </label>
	            <input
	              id="login-email"
	              type="email"
	              autoComplete="email"
	              value={email}
	              onChange={(e) => setEmail(e.target.value)}
	              placeholder="admin@issueflow.dev"
	              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
	            />
	            {fieldErrors.email?.[0] && (
	              <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>
	            )}
	          </div>

	          <div>
	            <label
	              htmlFor="login-password"
	              className="mb-1 block text-xs font-medium text-slate-700"
	            >
	              Password
	            </label>
	            <input
	              id="login-password"
	              type="password"
	              autoComplete="current-password"
	              value={password}
	              onChange={(e) => setPassword(e.target.value)}
	              placeholder="••••••••"
	              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
	            />
	            {fieldErrors.password?.[0] && (
	              <p className="mt-1 text-xs text-red-600">
	                {fieldErrors.password[0]}
	              </p>
	            )}
	          </div>

	          <button
	            type="submit"
	            disabled={isSubmitting}
	            className="w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
	          >
	            {isSubmitting ? "Signing in..." : "Sign In"}
	          </button>
	        </form>

	        <p className="text-center text-xs text-slate-500">
	          Don&apos;t have an account?{" "}
	          <Link to="/register" className="font-medium text-slate-900 underline">
	            Create an account
	          </Link>
	        </p>
	      </div>
	    </main>
	);
}