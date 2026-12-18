import { useEffect, useState } from "react";
import type { CreateIssueInput, Issue } from "@issue-flow/shared";
import { IssueCard } from "../components/IssueCard";
import { IssueForm } from "../components/IssueForm";
import { useAuth } from "../context/AuthContext";
import { apiClient } from "../lib/apiClient";

export function IssuesPage() {
	const { token, logout } = useAuth();
	const [issues, setIssues] = useState<Issue[]>([]);
	const [selectedIssueId, setSelectedIssueId] = useState<String | null>(null);
	const [isLoading, setIsLoading] = useState<Boolean>(true);
	const [fetchError, setFetchError] = useState<String | null>(null);

	useEffect(() => {
		document.title = `Issue-flow (${issues.length}) | Issues`;
	}, [issues.length]);

	useEffect(() => {
		let active = true;

		async function loadIssues() {
			setIsLoading(true);
			setFetchError(null);
			try {
				const json = await apiClient<{data: Issue[]}>("/api/issues");
				if (active) {
					setIssues(json.data);
				}
			} catch (err) {
				if (active) {
					setFetchError(
						err instanceof Error ? err.message : "Failed to load issues."
					)
				}
			} finally {
				if (active) {
					setIsLoading(false);
				}
			}
		}
		loadIssues();
		return () => {
			active = false;
		}
	}, [token, logout]);

	const handleCreateIssue = async (input: CreateIssueInput) => {
		const json = await apiClient<{ data: Issue }>("/api/issues", {
			method: "POST",
			body: input
		});
		setIssues((prev) => [json.data!, ...prev]);
	};

	return (
    <div className="space-y-6">
      <header className="flex items-baseline justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Issues</h1>
          <p className="text-sm text-slate-600">
            Engineering Incident &amp; Issue Tracker
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {issues.length} {issues.length === 1 ? "issue" : "issues"}
        </span>
      </header>

      <IssueForm onCreateIssue={handleCreateIssue} />

      {fetchError && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {fetchError}
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading issues...</p>
      ) : issues.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          No issues found yet. Log your first incident above.
        </p>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className={
                selectedIssueId === issue.id
                  ? "ring-2 ring-slate-900 rounded-lg"
                  : ""
              }
            >
              <IssueCard
                issue={issue}
                onSelect={(item) => setSelectedIssueId(item.id)}
              />
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
