export type ProjectStatus =
  | "listed"
  | "inprogress"
  | "completed"
  | "live"
  | "archive"
  | "paused"
  | "discarded";

export interface ReferenceLink {
  url: string;
  title: string;
}

export interface Project {
  id: string;
  project_name: string;
  description: string;
  reference_links: ReferenceLink[];
  start_date?: string | null;
  end_date?: string | null;
  status: ProjectStatus;
  created_at?: string;
  updated_at?: string;
}
