import { ui } from "../../../config/language";
import React, { useRef } from "react";
import { View } from "react-native";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { BaraqLogoMark } from "../../../components/brand";
import { spacing } from "../../../theme";
import { SetupSteps } from "../components/SetupSteps";

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const done = useRef(false);
  const proceed = () => {
    if (done.current) return;
    done.current = true;
    onComplete();
  };
  return (
    <AppScreen scroll backgroundColor="surface.background">
      <View style={{ gap: spacing["2xl"], maxWidth: 520, width: "100%", alignSelf: "center" }}>
        <BaraqLogoMark size="sm" />
        <SetupSteps step={1} />
        <AppText variant="h2" weight="bold">{ui("جهّز مساحتك الدراسية")}</AppText>
        <AppText color="text.muted">{ui("بعد تسجيل الدخول، اختر مسارك وموادك وحدّد هدفك الدراسي.")}</AppText>
        <AppCard style={{ gap: spacing.sm }}>
          <AppText weight="bold">{ui("طالب جامعي")}</AppText>
          <AppText color="text.muted">{ui("اختر كليتك وسنتك من المسارات المتاحة.")}</AppText>
        </AppCard>
        <AppCard style={{ gap: spacing.sm }}>
          <AppText weight="bold">{ui("منهج مدرسي أو دراسة مستقلة")}</AppText>
          <AppText color="text.muted">{ui("حدّد المرحلة الدراسية والمنهج أو المجال الذي تدرسه.")}</AppText>
        </AppCard>
        <AppButton testID="welcome-next" onPress={proceed} title={ui("متابعة")} />
        <AppButton testID="welcome-skip" onPress={proceed} title={ui("تخطي")} variant="ghost" />
      </View>
    </AppScreen>
  );
}
