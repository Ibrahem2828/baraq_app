export type ProjectId = string;

export type ProjectStatus = "active" | "archived";

export type Project = {
  public_id: ProjectId;
  title: string;
  // Only the subject id -- the backend's ProjectSerializer does not expand
  // this to a nested object, unlike some other resources in this app.
  // Resolve the display name against useUserSubjectsQuery() results.
  subject: number | null;
  goal: string;
  status: ProjectStatus;
  color: string;
  icon: string;
  source_count: number;
  ai_job_count: number;
  created_at: string;
  updated_at: string;
};

export type ProjectActivity = {
  id: number;
  event_type: string;
  request_id: string | null;
  artifact_type: string | null;
  artifact_id: string | null;
  metadata: Record<string, unknown>;
  actor_name: string | null;
  created_at: string;
};

export type CreateProjectRequest = {
  title: string;
  subject?: number | null;
  goal?: string;
  color?: string;
  icon?: string;
};

export type UpdateProjectRequest = Partial<CreateProjectRequest> & {
  status?: ProjectStatus;
};
