import React from "react";
import { View } from "react-native";
import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { useSubmitAIJobFeedbackMutation } from "../api/aiJobsQueries";

export const AIJobFeedback = ({ publicId }: { publicId: string }) => {
  const feedbackMutation = useSubmitAIJobFeedbackMutation();
  if (feedbackMutation.isSuccess) return <AppCard variant="muted"><View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs, justifyContent: "center" }}><AppIcon color="semantic.success" name="checkmark-circle" size={16} /><AppText align="center" color="text.secondary" variant="bodySmall">شكرًا لملاحظاتك.</AppText></View></AppCard>;
  return <AppCard style={{ gap: spacing.sm }} variant="muted"><AppText variant="bodySmall" weight="semiBold">هل كانت النتيجة مفيدة؟</AppText><View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}><AppButton leftIcon={<AppIcon color="text.primary" name="thumbs-up-outline" size={16} />} loading={feedbackMutation.isPending} onPress={() => void feedbackMutation.mutate({ publicId, payload: { rating: 5, is_helpful: true } })} title="نعم" variant="secondary" /><AppButton leftIcon={<AppIcon color="brand.primary" name="thumbs-down-outline" size={16} />} loading={feedbackMutation.isPending} onPress={() => void feedbackMutation.mutate({ publicId, payload: { rating: 1, is_helpful: false } })} title="لا" variant="ghost" /></View>{feedbackMutation.isError ? <AppText color="semantic.error" variant="caption">{feedbackMutation.error.message}</AppText> : null}</AppCard>;
};
