import React from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppText } from "../../components/ui/AppText";

export type BaraqProgressStatus =
  | "idle"
  | "created"
  | "queued"
  | "uploading"
  | "submitted"
  | "processing"
  | "validating"
  | "success"
  | "completed"
  | "error"
  | "failed"
  | "offline"
  | "canceled";

type BaraqLiveProgressLineProps = {
  actualProgress?: number | null;
  label?: string;
  status: BaraqProgressStatus;
  style?: StyleProp<ViewStyle>;
};

const stages: BaraqProgressStatus[] = ["queued", "submitted", "processing", "validating", "completed"];
const labels: Record<BaraqProgressStatus, string> = {
  idle: "بانتظار بدء العملية",
  created: "تم استلام الطلب",
  queued: "الطلب في قائمة الانتظار",
  uploading: "جارٍ رفع الملف",
  submitted: "تم إرسال الطلب",
  processing: "جارٍ تحليل المحتوى",
  validating: "جارٍ التحقق من النتيجة",
  success: "اكتملت العملية",
  completed: "اكتملت العملية",
  error: "تعذر إكمال العملية",
  failed: "تعذر إكمال العملية",
  offline: "توقفت المتابعة حتى عودة الشبكة",
  canceled: "تم إلغاء العملية",
};

const stageIndex = (status: BaraqProgressStatus): number => {
  if (status === "created" || status === "uploading") return 0;
  if (status === "success") return stages.length - 1;
  return stages.indexOf(status);
};

export const BaraqLiveProgressLine = ({
  actualProgress,
  label,
  status,
  style,
}: BaraqLiveProgressLineProps) => {
  const { colors } = useAppTheme();
  const normalizedProgress =
    typeof actualProgress === "number" ? Math.max(0, Math.min(1, actualProgress)) : undefined;
  const activeStage = stageIndex(status);
  const isSuccess = status === "success" || status === "completed";
  const isError = status === "error" || status === "failed" || status === "canceled";
  const tone = isSuccess ? colors.brand.gold : isError ? colors.semantic.error : colors.brand.primary;

  return (
    <View
      accessibilityLabel={label ?? labels[status]}
      accessibilityRole="progressbar"
      accessibilityValue={normalizedProgress === undefined ? undefined : { now: Math.round(normalizedProgress * 100), min: 0, max: 100 }}
      style={[{ gap: spacing.xs }, style]}
    >
      <View style={{ flexDirection: getDirectionalRow(), gap: spacing.xs }}>
        {stages.map((stage, index) => {
          const isActive = isSuccess || (!isError && activeStage >= index);
          return (
            <View
              key={stage}
              style={{
                backgroundColor: isActive ? tone : colors.surface.border,
                borderRadius: radius.full,
                flex: 1,
                height: 3,
                opacity: status === "offline" ? 0.6 : 1,
              }}
            />
          );
        })}
      </View>
      <AppText color={isError ? "semantic.error" : "text.muted"} variant="caption">
        {label ?? labels[status]}
      </AppText>
    </View>
  );
};

export const useBaraqProgressState = (status: string | null | undefined): BaraqProgressStatus => {
  const normalized = status?.toLowerCase();
  if (normalized === "created" || normalized === "queued" || normalized === "uploading" || normalized === "submitted" || normalized === "processing" || normalized === "validating" || normalized === "completed" || normalized === "failed" || normalized === "canceled") return normalized;
  return "idle";
};