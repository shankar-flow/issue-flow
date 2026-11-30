export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type Status = "BACKLOG" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";

export interface Issue {
  id: string;
  title: string;
  description?: string | null;
  priority: Priority;
  status: Status;
  createdAt: string;
}

export interface CreateIssueInput {
  title: string;
  description?: string;
  priority: Priority;
}