import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppCard, AppButton, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { useAuth } from "../../../hooks/useAuth";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { CharacterActionCard } from "../components/CharacterActionCard";
import { CharacterHeroCard } from "../components/CharacterHeroCard";

type Props = NativeStackScreenProps<AppStackParamList, "Rasheed">;

const tips = [
  "ابدأ بمهمة صغيرة اليوم.",
  "اختر موادك لتحصل على خطط أدق.",
  "استخدم فاحص بعد كل جلسة مراجعة.",
] as const;

export const RasheedScreen = ({ navigation }: Props) => {
  const { studentProfile, user } = useAuth();
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });

  const subjectCount = subjectsQuery.data?.count ?? subjectsQuery.data?.results.length ?? 0;
  const isProfileComplete = Boolean(studentProfile?.is_setup_completed);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <CharacterHeroCard
          accentColor="#1FA463"
          description="أنا رشيد، أساعدك في تحسين تجربتك الدراسية."
          imageSource={assets.characters.rasheed.advice}
          name="رشيد"
          role="الإرشاد وتحسين التجربة"
          statusLabel="متاح جزئيًا"
          title={`مرحبًا ${user?.full_name?.trim().split(/\s+/)[0] ?? "بك"}`}
        />

        <AppCard style={{ gap: spacing.md }} variant="muted">
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={isProfileComplete ? "الملف مكتمل" : "الملف غير مكتمل"} tone={isProfileComplete ? "green" : "gold"} />
            <AppBadge label={`${subjectCount} مواد`} tone="blue" />
          </View>
          <AppText color="text.secondary" variant="bodySmall">
            {studentProfile?.education_stage_name || "يمكنك إكمال ملفك الدراسي متى شئت، بدون تعطيل استخدام التطبيق."}
          </AppText>
        </AppCard>

        <View style={{ gap: spacing.md }}>
          <CharacterActionCard
            actionLabel={isProfileComplete ? "تعديل الملف الدراسي" : "أكمل ملفك الدراسي"}
            description="أضف مرحلتك الدراسية وهدفك لتظهر الخطط والاقتراحات بشكل أوضح."
            onPress={() => navigation.navigate("ProfileSetup")}
            title="الملف الدراسي"
          />
          <CharacterActionCard
            actionLabel="اختر موادك"
            description="اختيار المواد ينعكس مباشرة على الخطط والاختبارات المتاحة لك."
            onPress={() => navigation.navigate("SubjectsSelection")}
            title="المواد"
          />
          <CharacterActionCard
            actionLabel="الملف الشخصي"
            description="راجع بيانات حسابك وانتقل إلى الإعدادات عند الحاجة."
            onPress={() => navigation.navigate("Profile")}
            onSecondaryAction={() => navigation.navigate("Settings")}
            secondaryActionLabel="الإعدادات"
            title="حسابك"
          />
          <CharacterActionCard
            actionLabel="رفع مصدر"
            description="ارفع مصدرًا دراسيًا ليقدم لك رشيد إرشادات مناسبة حوله."
            onPress={() => navigation.navigate("SourceUpload")}
            onSecondaryAction={() => navigation.navigate("Sources")}
            secondaryActionLabel="مصادري"
            title="إرشادات من مصادرك"
          />
        </View>

        {subjectsQuery.isLoading ? (
          <AppLoading label="جاري تحميل المواد..." />
        ) : subjectsQuery.isError ? (
          <AppErrorState
            compact
            description={subjectsQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void subjectsQuery.refetch()}
            title="تعذر تحميل المواد"
          />
        ) : null}

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">
            نصائح رشيد
          </AppText>
          {tips.map((tip) => (
            <AppText key={tip} color="text.secondary" variant="bodySmall">
              - {tip}
            </AppText>
          ))}
          <AppButton
            fullWidth
            onPress={() => navigation.navigate("Home")}
            size="sm"
            title="العودة إلى الرئيسية"
            variant="secondary"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
