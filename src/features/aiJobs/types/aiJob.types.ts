export type AIJobCharacter = "fahes" | "khota" | "rasheed" | "kholasa" | "sada";

export type AIJobTaskType =
  | "fahes_generate_quiz"
  | "khota_generate_plan"
  | "rasheed_recommendations"
  | "kholasa_summary"
  | "kholasa_generate_summary"
  | "sada_transcription";

export type AIJobStatus =
  | "created"
  | "queued"
  | "submitted"
  | "processing"
  | "validating"
  | "output_ready"
  | "materializing"
  | "completed"
  | "failed"
  | "canceled";

export type AIJob = {
  project?: string | null;
  prompt?: string;
  answer?: string;
  source_pages?: number[];
  public_id: string;
  character: AIJobCharacter;
  task_type: AIJobTaskType;
  status: AIJobStatus;
  source: number | null;
  collection: number | null;
  subject: number | null;
  external_job_id: string;
  input_tokens?: number;
  output_tokens?: number;
  input_payload: Record<string, unknown>;
  parameters: Record<string, unknown>;
  result_payload: Record<string, unknown>;
  result_type: string;
  result_id: string;
  error_code: string;
  error_message: string;
  credits_reserved: boolean;
  credits_committed: boolean;
  submitted_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AIJobListItem = Pick<
  AIJob,
  | "project" | "prompt" | "answer" | "source_pages"
  | "public_id"
  | "character"
  | "task_type"
  | "status"
  | "source"
  | "collection"
  | "subject"
  | "result_type"
  | "result_id"
  | "error_code"
  | "submitted_at"
  | "completed_at"
  | "created_at"
  | "updated_at"
>;

export type CreateAIJobPayload = {
  task_type: AIJobTaskType;
  /** Project public id. Needed only when no source or collection carries one. */
  project?: string;
  source?: number | string;
  /** Several explicit sources for one request; mutually exclusive with `source` and `collection`. */
  source_ids?: (number | string)[];
  collection?: number | string;
  subject?: number | string;
  input?: Record<string, unknown>;
  parameters?: Record<string, unknown>;
  force?: boolean;
};

export type AIJobCapabilities = {
  service_enabled: boolean;
  characters: AIJobCharacter[];
  task_types: AIJobTaskType[];
  phase_one: AIJobCharacter[];
  phase_two: AIJobCharacter[];
};

/** Stored feedback_type choices shared by the backend model, the AI service issue enum and both clients. */
export type AIFeedbackType =
  | "general"
  | "incorrect"
  | "not_grounded"
  | "unclear"
  | "too_easy"
  | "too_hard"
  | "too_long"
  | "too_short"
  | "other";

/** A specific problem code a rating can carry (reason_codes entries). */
export type AIFeedbackReason = Exclude<AIFeedbackType, "general">;

export type SubmitAIJobFeedbackPayload = {
  rating: 1 | 2 | 3 | 4 | 5;
  is_helpful?: boolean | null;
  feedback_type?: AIFeedbackType;
  reason_codes?: string[];
  comment?: string;
  corrected_output?: Record<string, unknown>;
  training_consent?: boolean;
  consent_version?: string;
};

/** The caller's own rating for one AI job, as returned by POST/GET /ai/jobs/{public_id}/feedback/. */
export type AIJobFeedbackRecord = {
  id: number;
  rating: 1 | 2 | 3 | 4 | 5;
  is_helpful: boolean | null;
  feedback_type: AIFeedbackType;
  reason_codes: string[];
  comment: string;
  created_at: string;
  updated_at: string;
};

export const isTerminalAIJobStatus = (status: AIJobStatus): boolean =>
  status === "completed" || status === "failed" || status === "canceled";

export const isActiveAIJobStatus = (status: AIJobStatus): boolean => !isTerminalAIJobStatus(status);
