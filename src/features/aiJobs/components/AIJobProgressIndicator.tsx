import React from "react";
import { View } from "react-native";
import { AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import type { AIJobStatus } from "../types";

const steps: { status: AIJobStatus; label: string }[] = [{ status: "created", label: "استلام الطلب" }, { status: "queued", label: "في قائمة الانتظار" }, { status: "submitted", label: "إرسال الطلب" }, { status: "processing", label: "معالجة المحتوى" }, { status: "validating", label: "التحقق من النتيجة" }, { status: "completed", label: "اكتمال النتيجة" }];
const activeIndex = (status: AIJobStatus) => steps.findIndex((step) => step.status === status);
export const AIJobProgressIndicator = ({ status }: { status: AIJobStatus }) => {
  const current = activeIndex(status);
  if (status === "failed" || status === "canceled") return null;
  return <View style={{ gap: spacing.sm }}>{steps.map((step, index) => <View key={step.status} style={{ flexDirection: "row-reverse", alignItems: "center", gap: spacing.sm }}><AppText color={index <= current ? "brand.primary" : "text.muted"} variant="bodySmall">{index <= current ? "✓" : "○"}</AppText><AppText color={index === current ? "text.primary" : "text.muted"} variant="bodySmall">{step.label}</AppText></View>)}</View>;
};
