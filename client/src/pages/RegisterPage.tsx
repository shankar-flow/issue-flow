import { useState, type FormEvent }  from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { RegisterSchema, type AuthResponse} from "@issue-flow/shared";
import { useAuth } from "../context/AuthContext";
import { apiClient, ApiError } from "../lib/apiClient";

export function RegisterPage() {
	const { isAuthenticated, login } = useAuth();
	const navigate = useNavigate();

	const [name, setName] = useState("");
	const [email,setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [fieldErrors, setFieldErrors] = useState<
		Record<string, string[] | undefined>
	>({});
	const [formError, setFormError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	if (isAuthenticated) {
		return <Navigate to="/issues" replace />;
	}

	const handleSubmit = async (Event: FormEvent<HTMLFormElement>) => {
		Event.preventDefault();
		setFieldErrors({});
		setFormError(null);

		const parsed = RegisterSchema.safeParse({ name, email, password });
		if (!parsed.success) {
			setFieldErrors(parsed.error.flatten().fieldErrors);
			return;
		}

		setIsSubmitting(true);
		try {
			const auth = await apiClient<AuthResponse>("/api/auth/register", {
				method: "POST",
				body: parsed.data,
				skipAuth: true
			});
			login(auth);
			navigate("/issues", { replace: true });
		} catch (err) {
			if (err instanceof ApiError) {
				setFormError(err.message);
				if (err.details) setFieldErrors(err.details);
			}
		} finally {
			setIsSubmitting(false);
		}
	};
	return (
	    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
	      <div className="w-full max-w-md space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
	        <div>
	          <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
	          <p className="mt-1 text-sm text-slate-600">
	            Register as a team member to report and track engineering issues
	          </p>
	        </div>

	        <form onSubmit={handleSubmit} className="space-y-4">
	          {formError && (
	            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
	              {formError}
	            </p>
	          )}

	          <div>
	            <label
	              htmlFor="register-name"
	              className="mb-1 block text-xs font-medium text-slate-700"
	            >
	              Full Name
	            </label>
	            <input
	              id="register-name"
	              type="text"
	              autoComplete="name"
	              value={name}
	              onChange={(e) => setName(e.target.value)}
	              placeholder="Shankar R"
	              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
	            />
	            {fieldErrors.name?.[0] && (
	              <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
	            )}
	          </div>

	          <div>
	            <label
	              htmlFor="register-email"
	              className="mb-1 block text-xs font-medium text-slate-700"
	            >
	              Email
	            </label>
	            <input
	              id="register-email"
	              type="email"
	              autoComplete="email"
	              value={email}
	              onChange={(e) => setEmail(e.target.value)}
	              placeholder="you@issueflow.dev"
	              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
	            />
	            {fieldErrors.email?.[0] && (
	              <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>
	            )}
	          </div>

	          <div>
	            <label
	              htmlFor="register-password"
	              className="mb-1 block text-xs font-medium text-slate-700"
	            >
	              Password (min 8 characters)
	            </label>
	            <input
	              id="register-password"
	              type="password"
	              autoComplete="new-password"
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
	            {isSubmitting ? "Creating account..." : "Create Account"}
	          </button>
	        </form>

	        <p className="text-center text-xs text-slate-500">
	          Already have an account?{" "}
	          <Link to="/login" className="font-medium text-slate-900 underline">
	            Sign in
	          </Link>
	        </p>
	      </div>
	    </main>
	);
}