export type Subject = {
  id: number;
  name: string;
  education_stage: number;
  education_stage_name: string;
  grade_level?: string;
  description: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type UserSubject = {
  id: number;
  subject: Subject;
  created_at: string;
};

export type UserSubjectCreateRequest = {
  subject: number;
};

export type UserSubjectCreateResponse = {
  id: number;
  subject: number;
  created_at: string;
};

export type PaginatedResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};
