import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { CHARACTERS } from "../../../config/constants";
import { AppStackParamList } from "../../../navigation/types";
import { colors, spacing } from "../../../theme";
import { CharacterCard, FeatureCard, QuizMiniCard, StatCard, TaskMiniCard } from "../../../components/cards";
import { AppPasswordInput, AppSelectField, AppTextInput } from "../../../components/forms";
import { ContentContainer, ScreenHeader, SectionHeader } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppChip,
  AppDivider,
  AppEmptyState,
  AppErrorState,
  AppIconButton,
  AppLoading,
  AppProgressBar,
  AppScreen,
  AppText,
} from "../../../components/ui";

type Props = NativeStackScreenProps<AppStackParamList, "DesignSystemPreview">;

const characterCards = [
  { ...CHARACTERS.khota, color: colors.characters.khota },
  { ...CHARACTERS.fahes, color: colors.characters.fahes },
  { ...CHARACTERS.kholasa, color: colors.characters.kholasa },
  { ...CHARACTERS.rasheed, color: colors.characters.rasheed },
  { ...CHARACTERS.sada, color: colors.characters.sada },
];

export const DesignSystemPreviewScreen = ({ navigation }: Props) => {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [subject, setSubject] = useState("");

  return (
    <AppScreen
      backgroundColor="surface.background"
      contentContainerStyle={{ gap: spacing["3xl"], paddingBottom: spacing["4xl"] }}
      scroll
    >
      <ContentContainer gap={spacing["3xl"]}>
        <ScreenHeader
          leftAction={<AppIconButton label="<" onPress={() => navigation.goBack()} variant="ghost" />}
          rightAction={<AppBadge label="Internal Preview" tone="purple" />}
          subtitle="شاشة داخلية لمراجعة الـ Design System والأصول البصرية والمكونات قبل بناء الشاشات الفعلية."
          title="برّاق Design System"
        />

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Typography" />
          <AppCard style={{ gap: spacing.md }} variant="elevated">
            <AppText variant="display" weight="bold">
              برّاق
            </AppText>
            <AppText variant="h1" weight="bold">
              عنوان رئيسي عربي
            </AppText>
            <AppText variant="h2" weight="semiBold">
              عنوان ثانوي للاستخدام داخل الشاشات
            </AppText>
            <AppText variant="body">
              هذا مثال على نص body قابل للاستخدام لاحقًا في شاشات التعلم والخطط والاختبارات.
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              هذا مثال على bodySmall لشرح الحالات الثانوية والملاحظات.
            </AppText>
            <AppText color="text.muted" variant="caption">
              Caption لتفاصيل صغيرة ورسائل مساعدة.
            </AppText>
          </AppCard>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Buttons" />
          <View style={{ gap: spacing.md }}>
            <AppButton title="Primary Button" variant="primary" />
            <AppButton title="Secondary Button" variant="secondary" />
            <AppButton title="Outline Button" variant="outline" />
            <AppButton title="Ghost Button" variant="ghost" />
            <AppButton title="Danger Button" variant="danger" />
            <AppButton loading title="Loading State" variant="primary" />
          </View>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Cards + Status" />
          <AppCard style={{ gap: spacing.md }} variant="elevated">
            <AppText variant="title" weight="semiBold">
              AppCard
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              حاوية عامة للمحتوى، يمكن استخدامها كأساس لجميع الـ cards المتخصصة.
            </AppText>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              <AppBadge label="Primary" tone="primary" />
              <AppBadge label="Success" tone="success" />
              <AppBadge label="Info" tone="info" />
              <AppChip label="Chip افتراضي" />
              <AppChip label="Chip محدد" selected />
            </View>
            <AppDivider />
            <AppProgressBar label="مستوى التقدم" progress={0.68} tone="purple" />
          </AppCard>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Forms" />
          <View style={{ gap: spacing.lg }}>
            <AppTextInput
              helperText="سيستخدم لاحقًا مع react-hook-form"
              label="الاسم الكامل"
              onChangeText={setName}
              placeholder="أدخل اسمك"
              required
              value={name}
            />
            <AppPasswordInput
              helperText="8 أحرف على الأقل"
              label="كلمة المرور"
              onChangeText={setPassword}
              placeholder="••••••••"
              required
              value={password}
            />
            <AppSelectField
              helperText="هذا حقل Pressable مؤقت، وليس dropdown كامل بعد"
              label="المادة الدراسية"
              onPress={() => setSubject((current) => (current ? "" : "الرياضيات"))}
              placeholder="اختر مادة"
              value={subject}
            />
          </View>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Feedback States" />
          <View style={{ gap: spacing.lg }}>
            <AppLoading label="جارٍ تحميل بيانات المعاينة..." size="small" />
            <AppEmptyState
              actionLabel="إضافة عناصر"
              description="يُستخدم لاحقًا مع حالات عدم وجود مهام أو اختبارات أو مواد."
              onAction={() => undefined}
              title="لا توجد بيانات حاليًا"
            />
            <AppErrorState
              message="هذا مثال على حالة فشل عامة بدون طلب API حقيقي."
              onRetry={() => undefined}
              title="حدث خطأ أثناء تحميل المحتوى"
            />
          </View>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Stat + Feature Cards" />
          <View style={{ gap: spacing.md }}>
            <StatCard subtitle="لليوم الحالي" title="مهام اليوم" tone="blue" value="08" />
            <StatCard subtitle="تحتاج انتباهًا" title="اختبارات قادمة" tone="gold" value="03" />
            <FeatureCard
              actionLabel="استكشاف"
              description="بطاقة ميزة reusable يمكن استخدامها لاحقًا في Home أو Onboarding أو Settings."
              onPress={() => undefined}
              title="رفقاء التعلم الذكي"
              tone="purple"
            />
          </View>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Characters" />
          <View style={{ gap: spacing.md }}>
            {characterCards.map((character) => (
              <CharacterCard
                color={character.color}
                key={character.name}
                name={character.name}
                role={character.role}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.lg }}>
          <SectionHeader title="Mini Product Cards" />
          <View style={{ gap: spacing.md }}>
            <TaskMiniCard
              description="مراجعة مفاهيم الجبر الأساسية وتجهيز أسئلة سريعة."
              estimatedMinutes={35}
              status="in_progress"
              title="مهمة مراجعة الرياضيات"
            />
            <QuizMiniCard
              difficulty="medium"
              questionsCount={12}
              subjectName="العلوم"
              title="اختبار قصير في الخلايا"
            />
          </View>
        </View>
      </ContentContainer>
    </AppScreen>
  );
};
