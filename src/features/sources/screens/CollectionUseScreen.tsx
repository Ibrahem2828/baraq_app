import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppLoading, AppSuccessState, AppText } from "../../../components/ui";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { LibraryCharacterActions } from "../components";
import {
  useSourceCollectionCapabilitiesQuery,
  useSourceCollectionQuery,
  useUseCollectionWithFahesMutation,
  useUseCollectionWithKhotaMutation,
  useUseCollectionWithKholasaMutation,
  useUseCollectionWithRasheedMutation,
  useUseCollectionWithSadaMutation,
} from "../api/sourceCollectionsQueries";
import type { CollectionUseResponse, SourceCharacter, SourceId } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionUse">;

type InteractionResult = {
  character: SourceCharacter;
  response: CollectionUseResponse;
};

const getResultId = (response: CollectionUseResponse): SourceId | undefined =>
  response.study_plan?.id ?? response.quiz?.id ?? response.result_id ?? response.interaction?.result_id ?? undefined;

const adviceToText = (advice: CollectionUseResponse["advice"]): string | null => {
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

export const CollectionUseScreen = ({ navigation, route }: Props) => {
  const { collectionId } = route.params;
  const collectionQuery = useSourceCollectionQuery(collectionId);
  const capabilitiesQuery = useSourceCollectionCapabilitiesQuery(collectionId);
  const khotaMutation = useUseCollectionWithKhotaMutation();
  const fahesMutation = useUseCollectionWithFahesMutation();
  const rasheedMutation = useUseCollectionWithRasheedMutation();
  const kholasaMutation = useUseCollectionWithKholasaMutation();
  const sadaMutation = useUseCollectionWithSadaMutation();
  const [pendingCharacter, setPendingCharacter] = useState<SourceCharacter | null>(null);
  const [result, setResult] = useState<InteractionResult | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const collection = collectionQuery.data;
  const capabilities = useMemo(
    () => capabilitiesQuery.data ?? collection?.capabilities ?? null,
    [capabilitiesQuery.data, collection?.capabilities],
  );
  const currentError =
    khotaMutation.error ??
    fahesMutation.error ??
    rasheedMutation.error ??
    kholasaMutation.error ??
    sadaMutation.error;

  const runCharacter = async (character: SourceCharacter) => {
    setLocalNotice(null);
    setResult(null);

    if (character === "kholasa") {
      setLocalNotice("تلخيص مصادر المجلد قريبًا. هذه الحالة ليست خطأ.");
      return;
    }

    if (character === "sada") {
      setLocalNotice("المحاضرات الصوتية قريبًا. هذه الحالة ليست خطأ.");
      return;
    }

    const capability = capabilities?.[character];
    if (capability && !capability.available) {
      setLocalNotice(capability.message);
      return;
    }

    setPendingCharacter(character);
    try {
      const response =
        character === "khota"
          ? await khotaMutation.mutateAsync(collectionId)
          : character === "fahes"
            ? await fahesMutation.mutateAsync(collectionId)
            : character === "rasheed"
              ? await rasheedMutation.mutateAsync(collectionId)
              : character === "kholasa"
                ? await kholasaMutation.mutateAsync(collectionId)
                : await sadaMutation.mutateAsync(collectionId);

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

  if (collectionQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل المجلد..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (collectionQuery.isError || !collection) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={collectionQuery.error?.message ?? "تعذر العثور على المجلد."}
          imageSource={assets.empty.apiError}
          onAction={() => void collectionQuery.refetch()}
          title="تعذر تحميل المجلد"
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
        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppText variant="h2" weight="bold">
            استخدام المجلد مع الشخصيات
          </AppText>
          <AppText color="text.secondary" variant="body">
            {collection.name}
          </AppText>
        </AppCard>

        {capabilitiesQuery.isLoading ? (
          <AppLoading label="جاري تحميل قدرات الشخصيات..." />
        ) : capabilitiesQuery.isError ? (
          <AppErrorState
            compact
            description={capabilitiesQuery.error.message}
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
          targetType="collection"
        />

        {localNotice ? (
          <AppCard style={{ gap: spacing.md }} variant="muted">
            <AppText variant="title" weight="bold">
              رسالة برّاق
            </AppText>
            <AppText color="text.secondary" variant="bodySmall">
              {localNotice}
            </AppText>
          </AppCard>
        ) : null}

        {currentError ? (
          <AppErrorState compact description={currentError.message} title="تعذر استخدام المجلد" />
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
                ? "أنشأت خُطى خطة من المجلد"
                : result.character === "fahes"
                  ? "جهّز فاحص اختبارًا من المجلد"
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

        <AppButton
          fullWidth
          onPress={() => navigation.navigate("CollectionDetails", { collectionId })}
          title="العودة إلى المجلد"
          variant="secondary"
        />
      </View>
    </AppShell>
  );
};
