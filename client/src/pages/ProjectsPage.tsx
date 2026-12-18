import { useEffect, useState } from "react";
import type { Project } from "@issue-flow/shared";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../lib/apiClient";

export function ProjectsPage() {
	const { token, user, logout } = useAuth();
	const [projects, setProjects] = useState<Project[]>([]);
	const [isLoading, setIsLoading] = useState<Boolean>(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let active = true;

		async function loadProjects() {
			setIsLoading(true);
			setError(null);
			try {
				const json = await apiClient<{ data: Project[] }>("/api/projects");
				if (active) {
					setProjects(json.data);
				}
			} catch (err) {
				if (active) {
					setError(
						err instanceof Error ? err.message : "Failed to load projects."
					)
				}
			} finally {
				if (active) {
					setIsLoading(false);
				}
			}
		}

		loadProjects();
		return () => {
			active = false;
		};
	}, [token, logout]);

	return (
    <div className="space-y-6">
      <header className="flex items-baseline justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-600">
            Active engineering workspaces ({user?.role} access)
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </span>
      </header>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading projects...</p>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                  {project.key}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(project.createdAt).toLocaleDateString()}
                </span>
              </div>
              <h2 className="mt-2 text-base font-semibold text-slate-900">
                {project.name}
              </h2>
              {project.description && (
                <p className="mt-1 text-sm text-slate-600">
                  {project.description}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}