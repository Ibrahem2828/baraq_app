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
  project?: string | null;
  id: SourceId;
  title: string;
  description?: string | null;
  source_type: SourceType;
  subject?: number | string | null;
  subject_name?: string | null;
  collection?: SourceId | StudentSourceCollection | null;
  collection_id?: SourceId | null;
  collection_name?: string | null;
  original_filename?: string | null;
  file_size?: number | null;
  mime_type?: string | null;
  extension?: string | null;
  status: SourceStatus;
  created_at: string;
  updated_at: string;
  capabilities?: Partial<SourceCapabilities> | null;
};

export type StudentSourceCollection = {
  id: SourceId;
  name: string;
  /** Project public id; folders created before the project rule may not have one. */
  project?: string | null;
  description?: string | null;
  subject?: SourceId | null;
  subject_name?: string | null;
  color?: string | null;
  icon?: string | null;
  status: string;
  source_count?: number | null;
  total_file_size?: number | null;
  last_source_at?: string | null;
  created_at: string;
  updated_at: string;
  capabilities?: Partial<SourceCapabilities> | null;
};

export type StudentSourceCollectionDetail = StudentSourceCollection & {
  sources?: StudentSource[] | null;
  capabilities?: Partial<SourceCapabilities> | null;
};

export type CreateCollectionRequest = {
  name: string;
  /** Project public id. The backend requires one for every folder. */
  project?: string;
  description?: string;
  subject?: SourceId;
  color?: string;
  icon?: string;
};

export type UpdateCollectionRequest = Partial<{
  name: string;
  description: string;
  subject: SourceId | null;
  color: string;
  icon: string;
  status: string;
}>;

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

export type CollectionUseResponse = {
  success: boolean;
  available?: boolean;
  message: string;
  interaction?: StudentSourceInteraction | null;
  study_plan?: Partial<StudyPlanDetail> & { id?: SourceId };
  quiz?: Partial<QuizDetail> & { id?: SourceId };
  advice?: string | string[] | Record<string, SourceMetadataValue> | null;
  result_type?: "study_plan" | "quiz" | "advice" | string | null;
  result_id?: SourceId | null;
};

export type UploadStudentSourcePayload = {
  title: string;
  /** Project public id. Omit when the chosen folder already belongs to a project. */
  project?: string;
  description?: string;
  subject?: SourceId;
  collection?: SourceId;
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
