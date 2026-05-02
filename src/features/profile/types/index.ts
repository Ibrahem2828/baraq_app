export type EducationStage = {
  id: number;
  name: string;
  description: string;
  order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type StudentProfile = {
  id: number;
  education_stage: number | null;
  education_stage_name?: string | null;
  grade_level?: string;
  specialization?: string;
  study_goal?: string;
  daily_study_hours?: number | null;
  is_setup_completed: boolean;
  created_at?: string;
  updated_at?: string;
};

export type StudentProfileRequest = {
  education_stage: number;
  grade_level: string;
  specialization?: string;
  study_goal?: string;
  daily_study_hours?: number;
};
