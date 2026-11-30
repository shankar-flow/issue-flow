// client/src/components/IssueForm.tsx
import { useState, type FormEvent } from "react";
import type { CreateIssueInput, Priority } from "../types/issue";

interface IssueFormProps {
  onCreateIssue: (input: CreateIssueInput) => Promise<void>;
}

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export function IssueForm({ onCreateIssue }: IssueFormProps) {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      setError("Title must be at least 3 characters.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onCreateIssue({
        title: trimmedTitle,
        description: description.trim() || undefined,
        priority,
      });

      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create issue."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          Log New Issue
        </h2>
        <span className="text-xs text-slate-400">PostgreSQL + Zod API</span>
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <div>
        <label
          htmlFor="issue-title"
          className="block text-xs font-medium text-slate-700 mb-1"
        >
          Title *
        </label>
        <input
          id="issue-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Worker queue lag on webhook retries"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="issue-description"
          className="block text-xs font-medium text-slate-700 mb-1"
        >
          Description
        </label>
        <textarea
          id="issue-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Context, reproduction steps, or impact..."
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <label
            htmlFor="issue-priority"
            className="block text-xs font-medium text-slate-700 mb-1"
          >
            Priority
          </label>
          <select
            id="issue-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          >
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? "Saving..." : "Create Issue"}
        </button>
      </div>
    </form>
  );
}