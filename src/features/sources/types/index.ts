import type { QuizDetail } from "../../quizzes/types";
import type { StudyPlanDetail } from "../../studyPlans/types";

export type SourceId = number | string;

export type SourceType =
  | "pdf"
  | "text"
  | "image"
  | "document"
  | "presentation"
  | "audio"
  | "link"
  | "other";

export type SourceStatus = "uploaded" | "processing" | "ready" | "failed";

export type SourceCharacter = "khota" | "fahes" | "rasheed" | "kholasa" | "sada";

export type SourceCharacterAction =
  | "create_study_plan"
  | "create_quiz"
  | "study_advice"
  | "summarize"
  | "voice_help"
  | "unavailable";

export type CharacterCapability = {
  available: boolean;
  actions: string[];
  message: string;
};

export type SourceCapabilities = {
  khota: CharacterCapability;
  fahes: CharacterCapability;
  rasheed: CharacterCapability;
  kholasa: CharacterCapability;
  sada: CharacterCapability;
};

export type StudentSource = {
  id: SourceId;
  title: string;
  description?: string | null;
  source_type: SourceType;
  subject?: number | string | null;
  subject_name?: string | null;
  original_filename?: string | null;
  file_size?: number | null;
  mime_type?: string | null;
  extension?: string | null;
  status: SourceStatus;
  created_at: string;
  updated_at: string;
  capabilities?: Partial<SourceCapabilities> | null;
};

export type SourceMetadataValue =
  | string
  | number
  | boolean
  | null
  | SourceMetadataValue[]
  | { [key: string]: SourceMetadataValue };

export type StudentSourceDetail = StudentSource & {
  file_url?: string | null;
  extracted_text_preview?: string | null;
  has_extracted_text?: boolean;
  processing_error?: string | null;
  metadata?: Record<string, SourceMetadataValue> | null;
  capabilities?: Partial<SourceCapabilities> | null;
};

export type StudentSourceInteraction = {
  id: SourceId;
  source: SourceId | StudentSource;
  character: SourceCharacter;
  action: SourceCharacterAction | string;
  status: string;
  result_type?: "study_plan" | "quiz" | "advice" | string | null;
  result_id?: SourceId | null;
  message: string;
  metadata?: Record<string, SourceMetadataValue> | null;
  created_at: string;
};

export type UseWithCharacterRequest = {
  character: SourceCharacter;
  action?: SourceCharacterAction | string;
};

export type UseWithCharacterResponse = {
  success: boolean;
  available?: boolean;
  message: string;
  interaction?: StudentSourceInteraction | null;
  study_plan?: Partial<StudyPlanDetail> & { id?: SourceId };
  quiz?: Partial<QuizDetail> & { id?: SourceId };
  advice?: string | string[] | Record<string, SourceMetadataValue> | null;
  result_type?: "study_plan" | "quiz" | "advice" | string | null;
  result_id?: SourceId | null;
  metadata?: Record<string, SourceMetadataValue> | null;
};

export type UploadStudentSourcePayload = {
  title: string;
  description?: string;
  subject?: SourceId;
  file: {
    uri: string;
    name: string;
    type: string;
  };
};

export type UpdateStudentSourcePayload = Partial<{
  title: string;
  description: string;
  subject: SourceId | null;
}>;

export type ProcessStudentSourceResponse = {
  success?: boolean;
  message: string;
  source?: StudentSourceDetail;
};
