/** "" is a school/baccalaureate student; the others are university health faculties. */
export type Faculty = "" | "medicine" | "pharmacy" | "dentistry";
export type HealthFaculty = Exclude<Faculty, "">;

export type EducationStage = {
  id: number;
  name: string;
  description: string;
  order: number;
  is_active: boolean;
  /** Absent on older backends: treat as school (""). */
  faculty?: Faculty;
  study_year?: number | null;
  created_at?: string;
  updated_at?: string;
};

export type StudentProfile = {
  id: number;
  education_stage: number | null;
  education_stage_name?: string | null;
  grade_level?: string;
  independent_curriculum?: string;
  specialization?: string;
  study_goal?: string;
  daily_study_hours?: number | null;
  /** Read-only, derived by the backend from the chosen stage. */
  faculty?: Faculty;
  study_year?: number | null;
  is_setup_completed: boolean;
  created_at?: string;
  updated_at?: string;
};

export type StudentProfileRequest = {
  education_stage: number;
  grade_level: string;
  independent_curriculum?: string;
  specialization?: string;
  study_goal?: string;
  daily_study_hours?: number;
};
