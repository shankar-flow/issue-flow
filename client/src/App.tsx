// client/src/App.tsx
import { useEffect, useState } from "react";
import { createIssue, fetchIssues } from "./api/issues";
import { IssueCard } from "./components/IssueCard";
import { IssueForm } from "./components/IssueForm";
import type { CreateIssueInput, Issue } from "./types/issue";

export function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Issue-Flow (${issues.length}) | Incident Tracker`;
  }, [issues.length]);

  useEffect(() => {
    let active = true;

    async function loadIssues() {
      setIsLoading(true);
      setFetchError(null);
      try {
        const data = await fetchIssues();
        if (active) {
          setIssues(data);
        }
      } catch (err) {
        if (active) {
          setFetchError(
            err instanceof Error ? err.message : "Failed to load issues."
          );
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
    };
  }, []);

  const handleCreateIssue = async (input: CreateIssueInput) => {
    const created = await createIssue(input);
    setIssues((prevIssues) => [created, ...prevIssues]);
  };

  const handleSelectIssue = (issue: Issue) => {
    setSelectedIssueId(issue.id);
    console.log("Selected issue:", issue.id, issue.title);
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-baseline justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Issue-Flow</h1>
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
          <p className="text-sm text-slate-500">Loading issues from API...</p>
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
                <IssueCard issue={issue} onSelect={handleSelectIssue} />
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

export default App;