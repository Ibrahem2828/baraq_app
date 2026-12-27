import { ui, uiLocale } from "../../../config/language";
import React from "react";
import { AppCard, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import type { AIJob, AIJobStatus } from "../types";

const labels: Record<AIJobStatus, string> = { created: "تم إنشاء الطلب", queued: "طلبك في قائمة الانتظار", submitted: "تم إرسال الطلب إلى خدمة الذكاء الاصطناعي", processing: "جارٍ تحليل المحتوى وإنشاء النتيجة", validating: "جارٍ التحقق من جودة النتيجة", output_ready: "أُعدّ المحتوى", materializing: "جارٍ حفظ النتيجة", completed: "اكتملت النتيجة بنجاح", failed: "تعذر إكمال الطلب", canceled: "تم إلغاء الطلب" };
export const AIJobStatusCard = ({ job, label }: { job: AIJob; label?: string }) => <AppCard style={{ gap: spacing.sm }} variant="elevated"><AppText variant="title" weight="bold">{ui("حالة المهمة الذكية")}</AppText>{label ? <AppText color="text.secondary" variant="bodySmall">{label}</AppText> : null}<AppText color="text.secondary" variant="body">{ui(labels[job.status])}</AppText><AppText color="text.muted" variant="caption">{ui("وقت البدء:")}{" "}{new Date(job.created_at).toLocaleString(uiLocale())}</AppText></AppCard>;
export const aiJobStatusLabel = (status: AIJobStatus) => ui(labels[status]);
