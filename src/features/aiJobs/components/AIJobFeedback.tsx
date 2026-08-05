import React from "react";
import { View } from "react-native";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import { useSubmitAIJobFeedbackMutation } from "../api/aiJobsQueries";

export const AIJobFeedback = ({ publicId }: { publicId: string }) => {
  const feedbackMutation = useSubmitAIJobFeedbackMutation();
  if (feedbackMutation.isSuccess) return <AppCard variant="muted"><AppText align="center" color="text.secondary" variant="bodySmall">شكرًا لملاحظاتك.</AppText></AppCard>;
  return <AppCard style={{ gap: spacing.sm }} variant="muted"><AppText variant="bodySmall" weight="semiBold">هل كانت النتيجة مفيدة؟</AppText><View style={{ flexDirection: "row-reverse", gap: spacing.sm }}><AppButton loading={feedbackMutation.isPending} onPress={() => void feedbackMutation.mutate({ publicId, payload: { rating: 5, is_helpful: true } })} title="نعم" variant="secondary" /><AppButton loading={feedbackMutation.isPending} onPress={() => void feedbackMutation.mutate({ publicId, payload: { rating: 1, is_helpful: false } })} title="لا" variant="ghost" /></View>{feedbackMutation.isError ? <AppText color="semantic.error" variant="caption">{feedbackMutation.error.message}</AppText> : null}</AppCard>;
};
