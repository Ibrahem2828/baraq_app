import React, { useState } from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { ChipChoiceField } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppButton, AppCard, AppEmptyState, AppErrorState, AppIcon, AppSkeleton, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { authFeedback } from "../../auth/authFeedback";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { QUEUE_LIMIT, useDeleteMistakeMutation, useDueReviewCount, useMistakesQuery } from "../api/mistakesQueries";
import { MistakeCard } from "../components/MistakeCard";
import type { MistakeEntry, MistakeStatus } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "MistakesNotebook">;

const STATUS_OPTIONS: { label: string; value: MistakeStatus }[] = [
  { label: "قيد المراجعة", value: "active" },
  { label: "متقنة", value: "mastered" },
];

const ListSkeleton = () => (
  <View accessibilityLabel="جارٍ تحميل دفتر الأخطاء" accessibilityRole="progressbar" accessible style={{ gap: spacing.md }}>
    {[0, 1, 2].map((key) => (
      <AppCard key={key} style={{ gap: spacing.md }} variant="elevated">
        <AppSkeleton height={18} width="35%" />
        <AppSkeleton height={16} />
        <AppSkeleton height={16} width="75%" />
        <AppSkeleton height={6} />
      </AppCard>
    ))}
  </View>
);

export const MistakesNotebookScreen = ({ navigation }: Props) => {
  const [status, setStatus] = useState<MistakeStatus>("active");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const query = useMistakesQuery({ status, ...(subjectId ? { subject: subjectId } : {}) });
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const dueQuery = useDueReviewCount();
  const deleteMutation = useDeleteMistakeMutation();
  const subjects = subjectsQuery.data?.results ?? [];
  const entries = query.data?.results ?? [];

  const confirmDelete = (entry: MistakeEntry) =>
    Alert.alert("حذف من دفتر الأخطاء", "هل تريد حذف هذا السؤال من دفتر أخطائك؟ لا يمكن التراجع عن ذلك.", [
      { text: "إلغاء", style: "cancel" },
      { text: "حذف", style: "destructive", onPress: () => deleteMutation.mutate(entry.id) },
    ]);

  const dueLabel = dueQuery.count >= QUEUE_LIMIT ? `${QUEUE_LIMIT}+` : String(dueQuery.count);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <BaraqSectionHeader
          description="اجمع الأسئلة التي أخطأت فيها، وراجعها على فترات متباعدة حتى تثبت."
          title="دفتر أخطائي"
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon color="brand.primary" name="albums-outline" size={20} />
            <AppText style={{ flex: 1 }} variant="title" weight="semiBold">
              مراجعة اليوم
            </AppText>
            {dueQuery.count > 0 ? <AppBadge label={dueLabel} tone="gold" variant="solid" /> : null}
          </View>
          <AppText color="text.secondary" variant="bodySmall">
            {dueQuery.isSuccess
              ? dueQuery.count > 0
                ? "لديك عناصر مستحقة للمراجعة الآن."
                : "لا توجد عناصر مستحقة اليوم. أحسنت."
              : "نتحقق مما هو مستحق اليوم..."}
          </AppText>
          <AppButton
            disabled={dueQuery.count === 0}
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="play-circle-outline" size={18} />}
            onPress={() => navigation.navigate("ReviewToday")}
            testID="notebook-start-review"
            title="ابدأ مراجعة اليوم"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="add-circle-outline" size={18} />}
            onPress={() => navigation.navigate("MistakeCreate")}
            testID="notebook-add"
            title="أضف خطأ من امتحان ورقي"
            variant="secondary"
          />
        </AppCard>

        <View style={{ gap: spacing.md }}>
          <ChipChoiceField
            isSelected={(value) => status === value}
            label="الحالة"
            onPress={(value) => setStatus(value)}
            options={STATUS_OPTIONS}
          />
          {subjects.length > 0 ? (
            <ChipChoiceField
              isSelected={(value) => String(subjectId) === value}
              label="المادة"
              onPress={(value) => setSubjectId((current) => (String(current) === value ? null : Number(value)))}
              options={subjects.map((item) => ({ label: item.subject.name, value: String(item.subject.id) }))}
            />
          ) : null}
        </View>

        {query.isLoading ? <ListSkeleton /> : null}

        {query.isError ? (
          <AppErrorState
            description={authFeedback(query.error, "تعذّر تحميل دفتر الأخطاء.")}
            imageSource={assets.empty.apiError}
            onAction={() => void query.refetch()}
            title="فشل تحميل دفتر الأخطاء"
          />
        ) : null}

        {query.isSuccess && entries.length === 0 ? (
          <AppEmptyState
            actionLabel="أضف خطأ"
            compact
            description={
              status === "mastered"
                ? "الأسئلة التي تثبتها بالمراجعة ستظهر هنا."
                : "بعد أي اختبار اضغط «أضف أخطاء هذا الاختبار إلى دفتر أخطائي»، أو أضف سؤالًا من امتحان ورقي."
            }
            imageSource={assets.empty.noResults}
            onAction={() => navigation.navigate("MistakeCreate")}
            title={status === "mastered" ? "لا توجد أسئلة متقنة بعد" : "دفتر أخطائك فارغ"}
          />
        ) : null}

        {entries.map((entry) => (
          <MistakeCard entry={entry} key={entry.id} onDelete={confirmDelete} />
        ))}

        {deleteMutation.isError ? (
          <AppText accessibilityRole="alert" color="semantic.error" variant="bodySmall">
            تعذّر حذف السؤال. حاول مجددًا.
          </AppText>
        ) : null}
      </View>
    </AppShell>
  );
};
