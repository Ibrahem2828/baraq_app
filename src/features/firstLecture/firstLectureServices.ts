import * as DocumentPicker from "expo-document-picker";

import { createAIJob } from "../aiJobs/api/aiJobsApi";
import { trackActiveAIJob } from "../aiJobs/storage/activeAIJobsStorage";
import { ensureProjectForSubject } from "../projects/api/ensureProject";
import { uploadStudentSource } from "../sources/api/sourcesApi";
import { inferMimeType } from "../sources/utils/sourceFormatters";

import type { FirstLectureServices, LectureSource } from "./FirstLectureScreen";

/**
 * The journey's production ports.
 *
 * It guides the student as far as "this file, at this level of detail", then
 * hands over: the real kholasa job is created here and the app's own progress
 * screen takes it from there. Everything after that -- waiting, cancelling,
 * returning the credit when a job fails, picking the journey back up when the
 * app has been backgrounded, and opening the finished summary -- already has
 * one implementation in this app, and this adds no second one.
 *
 * `summarize` and `createPlan` are therefore absent: see `handOff`.
 */
export type FirstLectureHandOff = {
  /** The student's chosen subject, so the lecture lands in the right project. */
  subjectId?: number | null;
  subjectName?: string;
  /** Opens the app's existing AI job progress screen. */
  openProgress: (jobPublicId: string) => void;
};

/**
 * The backend takes `summary_length`, one of short/medium/detailed
 * (services.py:358), and silently falls back to medium for anything else. The
 * journey's own labels are Arabic, so sending them straight through made the
 * student's choice of قصير or مفصّل do nothing at all -- the job payload read
 * medium every time. Caught on a device by reading the job the app created.
 */
const SUMMARY_LENGTHS: Record<string, "short" | "medium" | "detailed"> = {
  "قصير": "short",
  "متوسط": "medium",
  "مفصّل": "detailed",
};

export const pickLectureFile: FirstLectureServices["pickFile"] = async () => {
  const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
  if (result.canceled || !result.assets?.length) return null;

  const asset = result.assets[0];
  return {
    kind: "file",
    name: asset.name,
    size: asset.size ?? 0,
    uri: asset.uri,
    mimeType: asset.mimeType ?? undefined,
  } as Extract<LectureSource, { kind: "file" }>;
};

export const createFirstLectureHandOff =
  ({ subjectId, subjectName, openProgress }: FirstLectureHandOff) =>
  async (source: LectureSource, detail: string): Promise<void> => {
    if (source.kind === "file" && !source.uri) {
      // The browser preview keeps a file's name and size without its contents,
      // so a source with no uri never came from the device picker.
      throw new Error("تعذّر قراءة الملف من الجهاز. اختره مجدداً.");
    }
    if (source.kind !== "file") {
      // Pasted text has no upload route of its own yet; the journey only
      // offers the file path in production until it does.
      throw new Error("أضف ملف المحاضرة لنبدأ.");
    }

    // A source must belong to a project before a job may read it (F-51).
    const { project } = await ensureProjectForSubject({
      id: subjectId ?? null,
      name: subjectName,
    });

    const uploaded = await uploadStudentSource({
      title: source.name.replace(/\.[^.]+$/, "") || source.name,
      project: project.public_id,
      subject: subjectId ?? undefined,
      file: {
        uri: source.uri as string,
        name: source.name,
        type: inferMimeType(source.name, source.mimeType ?? null),
      },
    });

    const job = await createAIJob({
      task_type: "kholasa_generate_summary",
      project: project.public_id,
      source: uploaded.id,
      input: { summary_length: SUMMARY_LENGTHS[detail] ?? "medium" },
    });

    // Tracked with the same store the lifecycle hook reads, so a job started
    // here is recovered exactly like any other if the app is closed on it.
    await trackActiveAIJob({ publicId: job.public_id, createdAt: new Date().toISOString() });

    openProgress(job.public_id);
  };
