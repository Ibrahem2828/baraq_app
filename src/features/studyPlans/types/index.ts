export type StudyPlanStatus = "draft" | "active" | "completed" | "cancelled";

export type StudyTaskStatus = "pending" | "in_progress" | "completed" | "skipped";

export type StudyTaskPriority = "low" | "medium" | "high";

export type DifficultyLevel = "easy" | "medium" | "hard";

export type GenerationType = "manual" | "ai";

export type SubjectSummary = {
  id: number;
  name: string;
  education_stage: number;
  education_stage_name: string;
  grade_level?: string;
  description: string;
  is_active: boolean;
};

export type StudyTask = {
  id: number;
  title: string;
  description: string;
  task_date: string;
  estimated_minutes: number;
  priority: StudyTaskPriority;
  status: StudyTaskStatus;
  order: number;
  completed_at: string | null;
};

export type StudyTaskUpdateRequest = {
  title?: string;
  description?: string;
  task_date?: string;
  estimated_minutes?: number;
  priority?: StudyTaskPriority;
  status?: StudyTaskStatus;
  order?: number;
};

export type StudyTaskStatusResponse = {
  id: number;
  status: StudyTaskStatus;
  completed_at: string | null;
};

export type StudyPlanListItem = {
  id: number;
  title: string;
  subject: SubjectSummary;
  start_date: string;
  end_date: string;
  status: StudyPlanStatus;
  difficulty_level: DifficultyLevel;
  generation_type: GenerationType;
  completion_percentage: string;
  total_tasks: number;
  completed_tasks: number;
};

export type StudyPlanDetail = StudyPlanListItem & {
  description: string;
  daily_study_minutes: number;
  goal: string;
  ai_request_id?: string | null;
  created_at: string;
  updated_at: string;
  tasks: StudyTask[];
};

export type StudyPlanCreateRequest = {
  /** Public id of the student's project; the backend refuses a plan without one. */
  project: string;
  title: string;
  description?: string;
  subject: number;
  start_date: string;
  end_date: string;
  daily_study_minutes: number;
  goal?: string;
  difficulty_level: DifficultyLevel;
  generation_type: GenerationType;
};

export type StudyPlanUpdateRequest = {
  title?: string;
  description?: string;
  status?: StudyPlanStatus;
  goal?: string;
  daily_study_minutes?: number;
  difficulty_level?: DifficultyLevel;
};

export type TodayTask = StudyTask & {
  plan: {
    id: number;
    title: string;
    status: StudyPlanStatus;
    subject: SubjectSummary;
  };
};

export type TaskSummary = {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  total_estimated_minutes: number;
};

export type TodayPlan = {
  date: string;
  summary: TaskSummary;
  tasks: TodayTask[];
};

export type WeekDay = {
  date: string;
  summary: TaskSummary;
  tasks: TodayTask[];
};

export type WeekPlan = {
  start_date: string;
  end_date: string;
  days: WeekDay[];
};
