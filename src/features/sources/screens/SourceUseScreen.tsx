import React, { useMemo, useState } from "react";
import { Image, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { LibraryCharacterActions, SourceStatusBadge, SourceTypeBadge } from "../components";
import {
  useStudentSourceCapabilitiesQuery,
  useStudentSourceQuery,
  useUseSourceWithFahesMutation,
  useUseSourceWithKhotaMutation,
  useUseSourceWithKholasaMutation,
  useUseSourceWithRasheedMutation,
  useUseSourceWithSadaMutation,
} from "../api/sourcesQueries";
import type { SourceCharacter, SourceId, UseWithCharacterResponse } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "SourceUse">;

type InteractionResult = {
  character: SourceCharacter;
  response: UseWithCharacterResponse;
};

const getResultId = (response: UseWithCharacterResponse): SourceId | undefined =>
  response.study_plan?.id ??
  response.quiz?.id ??
  response.result_id ??
  response.interaction?.result_id ??
  undefined;

const adviceToText = (advice: UseWithCharacterResponse["advice"]): string | null => {
  if (!advice) {
    return null;
  }

  if (typeof advice === "string") {
    return advice;
  }

  if (Array.isArray(advice)) {
    return advice.join("\n");
  }

  return Object.values(advice)
    .map((value) => (typeof value === "string" || typeof value === "number" ? String(value) : null))
    .filter(Boolean)
    .join("\n");
};

export const SourceUseScreen = ({ navigation, route }: Props) => {
  const { sourceId } = route.params;
  const sourceQuery = useStudentSourceQuery(sourceId);
  const capabilitiesQuery = useStudentSourceCapabilitiesQuery(sourceId);
  const khotaMutation = useUseSourceWithKhotaMutation();
  const fahesMutation = useUseSourceWithFahesMutation();
  const rasheedMutation = useUseSourceWithRasheedMutation();
  const kholasaMutation = useUseSourceWithKholasaMutation();
  const sadaMutation = useUseSourceWithSadaMutation();
  const [pendingCharacter, setPendingCharacter] = useState<SourceCharacter | null>(null);
  const [result, setResult] = useState<InteractionResult | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const source = sourceQuery.data;
  const currentError =
    khotaMutation.error ??
    fahesMutation.error ??
    rasheedMutation.error ??
    kholasaMutation.error ??
    sadaMutation.error;

  const capabilities = useMemo(
    () => capabilitiesQuery.data ?? source?.capabilities ?? null,
    [capabilitiesQuery.data, source?.capabilities],
  );

  const runCharacter = async (character: SourceCharacter) => {
    setLocalNotice(null);
    setResult(null);

    const capability = capabilities?.[character];

    if (capability && !capability.available) {
      setLocalNotice(capability.message);
      return;
    }

    if (character === "kholasa") {
      setLocalNotice("خلاصة غير متوفرة حاليًا. قريبًا ستساعدك في تلخيص مصادر الدراسة.");
      return;
    }

    if (character === "sada") {
      setLocalNotice("صدى غير متوفر حاليًا. قريبًا سيساعدك في المحاضرات الصوتية.");
      return;
    }

    setPendingCharacter(character);

    try {
      const response =
        character === "khota"
          ? await khotaMutation.mutateAsync(sourceId)
          : character === "fahes"
            ? await fahesMutation.mutateAsync(sourceId)
            : character === "rasheed"
              ? await rasheedMutation.mutateAsync(sourceId)
              : character === "kholasa"
                ? await kholasaMutation.mutateAsync(sourceId)
                : await sadaMutation.mutateAsync(sourceId);

      if (response.available === false) {
        setLocalNotice(response.message);
        return;
      }

      setResult({ character, response });
    } finally {
      setPendingCharacter(null);
    }
  };

  const openGeneratedResult = () => {
    if (!result) {
      return;
    }

    const resultId = getResultId(result.response);
    const numericId = Number(resultId);

    if (!Number.isFinite(numericId) || numericId <= 0) {
      setLocalNotice(result.response.message || "لم يرجع الباك معرفًا صالحًا للنتيجة.");
      return;
    }

    const resultType = result.response.result_type ?? result.response.interaction?.result_type;

    if (result.character === "khota" || resultType === "study_plan" || result.response.study_plan) {
      navigation.navigate("StudyPlanDetails", { planId: numericId });
      return;
    }

    if (result.character === "fahes" || resultType === "quiz" || result.response.quiz) {
      navigation.navigate("QuizDetails", { quizId: numericId });
    }
  };

  if (sourceQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل المصدر..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (sourceQuery.isError || !source) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={sourceQuery.error?.message ?? "تعذر العثور على المصدر."}
          imageSource={assets.empty.apiError}
          onAction={() => void sourceQuery.refetch()}
          title="تعذر تحميل المصدر"
        />
      </AppShell>
    );
  }

  const hasGeneratedTarget =
    result &&
    (result.character === "khota" ||
      result.character === "fahes" ||
      result.response.result_type === "study_plan" ||
      result.response.result_type === "quiz" ||
      result.response.study_plan ||
      result.response.quiz);

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
            <Image
              resizeMode="contain"
              source={assets.characters.rasheed.happy}
              style={{ width: 72, height: 72 }}
            />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="h2" weight="bold">
                استخدام المصدر
              </AppText>
              <AppText color="text.secondary" variant="bodySmall">
                {source.title}
              </AppText>
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                <SourceTypeBadge type={source.source_type} />
                <SourceStatusBadge status={source.status} />
              </View>
            </View>
          </View>
        </AppCard>

        {capabilitiesQuery.isLoading ? (
          <AppLoading label="جاري تحميل قدرات الشخصيات..." />
        ) : capabilitiesQuery.isError ? (
          <AppErrorState
            compact
            description={capabilitiesQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void capabilitiesQuery.refetch()}
            title="تعذر تحميل القدرات"
          />
        ) : null}

        <LibraryCharacterActions
          capabilities={capabilities}
          onUseFahes={() => void runCharacter("fahes")}
          onUseKhota={() => void runCharacter("khota")}
          onUseKholasa={() => void runCharacter("kholasa")}
          onUseRasheed={() => void runCharacter("rasheed")}
          onUseSada={() => void runCharacter("sada")}
          pendingCharacter={pendingCharacter}
          targetType="source"
        />

        {localNotice ? (
          <AppCard style={{ gap: spacing.md }} variant="muted">
            <AppText variant="title" weight="bold">
              رسالة برّاق
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {localNotice}
            </AppText>
            <View style={{ gap: spacing.sm }}>
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("SubjectsSelection")}
                title="اختيار مادة"
                variant="secondary"
              />
              <AppButton
                fullWidth
                onPress={() => navigation.navigate("SourceDetails", { sourceId })}
                title="تعديل المصدر لاحقًا"
                variant="ghost"
              />
            </View>
          </AppCard>
        ) : null}

        {currentError ? (
          <AppErrorState
            compact
            description={currentError.message}
            imageSource={assets.empty.apiError}
            title="تعذر استخدام المصدر"
          />
        ) : null}

        {result ? (
          <AppSuccessState
            compact
            action={
              hasGeneratedTarget
                ? {
                    label: result.character === "khota" ? "فتح الخطة" : "فتح الاختبار",
                    onPress: openGeneratedResult,
                    variant: "primary",
                  }
                : undefined
            }
            description={result.response.message}
            imageSource={
              result.character === "khota"
                ? assets.characters.khota.success
                : result.character === "fahes"
                  ? assets.characters.fahes.success
                  : assets.characters.rasheed.success
            }
            title={
              result.character === "khota"
                ? "أنشأت خُطى خطة من مصدرك"
                : result.character === "fahes"
                  ? "جهّز فاحص اختبارًا من مصدرك"
                  : "إرشادات رشيد"
            }
          />
        ) : null}

        {result?.character === "rasheed" ? (
          <AppCard style={{ gap: spacing.md }} variant="default">
            <AppText variant="title" weight="bold">
              نصائح رشيد
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {adviceToText(result.response.advice) || result.response.message}
            </AppText>
          </AppCard>
        ) : null}
      </View>
    </AppShell>
  );
};
