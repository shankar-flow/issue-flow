// client/src/api/issues.ts
import type { CreateIssueInput, Issue } from "../types/issue";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

interface IssuesListResponse {
  data: Issue[];
}

interface SingleIssueResponse {
  data: Issue;
  error?: string;
}

export async function fetchIssues(): Promise<Issue[]> {
  const response = await fetch(`${API_BASE_URL}/api/issues`);
  if (!response.ok) {
    throw new Error(`Failed to fetch issues (${response.status})`);
  }
  const json: IssuesListResponse = await response.json();
  return json.data;
}

export async function createIssue(input: CreateIssueInput): Promise<Issue> {
  const response = await fetch(`${API_BASE_URL}/api/issues`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const json: SingleIssueResponse = await response.json();
  if (!response.ok) {
    throw new Error(json.error || `Failed to create issue (${response.status})`);
  }
  return json.data;
}