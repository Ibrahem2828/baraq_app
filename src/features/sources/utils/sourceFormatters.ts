import dayjs from "dayjs";

import type { SourceStatus, SourceType, StudentSource } from "../types";

export const MAX_SOURCE_FILE_SIZE_BYTES = 50 * 1024 * 1024;

export function sourceUploadLimit(value?: number | string | null) {
  const planMB = Number(value);
  return planMB && Number.isFinite(planMB) && planMB > 0
    ? Math.min(planMB * 1024 * 1024, MAX_SOURCE_FILE_SIZE_BYTES)
    : MAX_SOURCE_FILE_SIZE_BYTES;
}

export const supportedSourceExtensions = [
  "pdf",
  "txt",
  "docx",
  "pptx",
  "mp3",
  "m4a",
  "wav",
] as const;

export const inferMimeType = (fileName: string, mimeType?: string | null): string => {
  if (mimeType?.trim()) {
    return mimeType;
  }

  const extension = getFileExtension(fileName);

  const mimeMap: Record<string, string> = {
    pdf: "application/pdf",
    txt: "text/plain",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
    wav: "audio/wav",
  };

  return mimeMap[extension] ?? "application/octet-stream";
};

export const getFileExtension = (fileName?: string | null): string => {
  if (!fileName) {
    return "";
  }

  const extension = fileName.split(".").pop()?.trim().toLowerCase();
  return extension && extension !== fileName.toLowerCase() ? extension : "";
};

export const isSupportedSourceFile = (fileName: string, mimeType?: string | null): boolean => {
  const extension = getFileExtension(fileName);

  if (!supportedSourceExtensions.some(item => item === extension)) return false;
  const mime = mimeType?.trim().toLowerCase();
  return !mime || mime === "application/octet-stream" || mime === inferMimeType(fileName)
    || (extension === "wav" && mime === "audio/x-wav")
    || (extension === "m4a" && mime === "audio/x-m4a")
    || (extension === "mp3" && mime === "audio/mp3");
};

export function sourceFileError(asset: { name: string; uri: string; size?: number | null; mimeType?: string | null }, limitBytes = MAX_SOURCE_FILE_SIZE_BYTES) {
  if (!asset || typeof asset.name !== "string" || typeof asset.uri !== "string"
      || !/^(file|content):\/\/[^?#\s]/i.test(asset.uri) || /[\p{Cc}]/u.test(asset.uri))
    return "تعذّر قراءة الملف من الجهاز.";
  if (asset.name.length > 255 || asset.name !== asset.name.trim() || asset.name.startsWith(".")
      || /[\\/:*?"<>|\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(asset.name)
      || (asset.mimeType != null && typeof asset.mimeType !== "string")
      || !isSupportedSourceFile(asset.name, asset.mimeType))
    return "اسم الملف أو امتداده لا يتوافق مع نوعه.";
  if (typeof asset.size !== "number" || !Number.isSafeInteger(asset.size) || asset.size <= 0)
    return "تعذّر التأكد من حجم الملف. اختر نسخة محلية غير فارغة.";
  return asset.size > limitBytes ? `الحد الأقصى للملف ${formatFileSize(limitBytes)}.` : "";
}

export const getSourceTypeFromFile = (
  fileName?: string | null,
  fallback?: SourceType,
): SourceType => {
  const extension = getFileExtension(fileName);

  if (extension === "pdf") {
    return "pdf";
  }

  if (extension === "txt") {
    return "text";
  }

  if (["jpg", "jpeg", "png", "webp"].includes(extension)) {
    return "image";
  }

  if (["doc", "docx"].includes(extension)) {
    return "document";
  }

  if (["ppt", "pptx"].includes(extension)) {
    return "presentation";
  }

  if (["mp3", "m4a", "wav"].includes(extension)) {
    return "audio";
  }

  return fallback ?? "other";
};

export const formatFileSize = (bytes?: number | null): string => {
  if (bytes === undefined || bytes === null || !Number.isFinite(bytes)) {
    return "غير محدد";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  }

  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
};

export const formatSourceDate = (value?: string | null): string => {
  if (!value) {
    return "-";
  }

  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY/MM/DD") : value;
};

export const getCollectionSources = (
  value?: StudentSource[] | { results?: StudentSource[] } | null,
): StudentSource[] => {
  if (!value) {
    return [];
  }

  return Array.isArray(value) ? value : value.results ?? [];
};

export const getSourceTypeLabel = (type: SourceType): string => {
  const labels: Record<SourceType, string> = {
    pdf: "PDF",
    text: "TXT",
    image: "صورة",
    document: "Word",
    presentation: "عرض تقديمي",
    audio: "صوت",
    link: "رابط",
    other: "ملف",
  };

  return labels[type] ?? labels.other;
};

export const getSourceStatusLabel = (status: SourceStatus): string => {
  const labels: Record<SourceStatus, string> = {
    uploaded: "مرفوع",
    processing: "قيد المعالجة",
    ready: "جاهز",
    failed: "فشل",
  };

  return labels[status] ?? status;
};
