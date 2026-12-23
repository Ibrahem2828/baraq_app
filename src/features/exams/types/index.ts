export type StudentExam = {
  id: number;
  title: string;
  /** Calendar date, YYYY-MM-DD. */
  exam_date: string;
  subject: number | null;
  subject_name: string | null;
  created_at: string;
};

export type StudentExamCreateRequest = {
  title: string;
  exam_date: string;
  subject?: number;
};
