// client/src/components/IssueCard.tsx
import type { Issue, Priority, Status } from "../types/issue";

interface IssueCardProps {
  issue: Issue;
  onSelect?: (issue: Issue) => void;
}

const PRIORITY_STYLES: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-700 border-slate-200",
  MEDIUM: "bg-amber-50 text-amber-800 border-amber-200",
  HIGH: "bg-orange-50 text-orange-800 border-orange-200",
  URGENT: "bg-red-50 text-red-800 border-red-200",
};

const STATUS_LABELS: Record<Status, string> = {
  BACKLOG: "Backlog",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

export function IssueCard({ issue, onSelect }: IssueCardProps) {
  return (
    <article
      onClick={() => onSelect?.(issue)}
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-sm cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-slate-500">{issue.id}</span>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[issue.priority]}`}
        >
          {issue.priority}
        </span>
      </div>

      <h2 className="mt-2 text-base font-semibold text-slate-900">
        {issue.title}
      </h2>

      {issue.description && (
        <p className="mt-1 text-sm text-slate-600 line-clamp-2">
          {issue.description}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
        <span className="font-medium text-slate-700">
          {STATUS_LABELS[issue.status]}
        </span>
        <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
      </div>
    </article>
  );
}