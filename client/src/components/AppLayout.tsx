import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.tsx";

export function AppLayout() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	const handleLogout = () => {
		logout();
		navigate("/login", { replace: true });
	}

	const navLinkClass = ({ isActive }: {isActive: Boolean}) =>
		`rounded-md px-3 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
    }`;
	return (
	    <div className="min-h-screen bg-slate-50">
	      <nav className="border-b border-slate-200 bg-white">
	        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3">
	          <div className="flex items-center gap-6">
	            <div>
	              <span className="text-lg font-bold text-slate-900">
	                Issue-Flow
	              </span>
	            </div>

	            <div className="flex items-center gap-2">
	              <NavLink to="/issues" className={navLinkClass}>
	                Issues
	              </NavLink>
	              <NavLink to="/projects" className={navLinkClass}>
	                Projects
	              </NavLink>
	            </div>
	          </div>

	          {user && (
	            <div className="flex items-center gap-3">
	              <div className="text-right">
	                <p className="text-xs font-medium text-slate-900">{user.name}</p>
	                <p className="text-[11px] font-mono text-slate-500">
	                  {user.role}
	                </p>
	              </div>
	              <button
	                type="button"
	                onClick={handleLogout}
	                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 cursor-pointer"
	              >
	                Logout
	              </button>
	            </div>
	          )}
	        </div>
	      </nav>

	      <main className="mx-auto max-w-5xl p-6">
	        <Outlet />
	      </main>
	    </div>
    );
}