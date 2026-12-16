import React, { useMemo, useState } from "react";
import { View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppCard, AppErrorState, AppIcon, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useCreateAIJobMutation } from "../../aiJobs";
import type { AIJobTaskType } from "../../aiJobs";
import { LibraryCharacterActions, SourceStatusBadge, SourceTypeBadge } from "../components";
import { useStudentSourceCapabilitiesQuery, useStudentSourceQuery } from "../api/sourcesQueries";
import type { SourceCharacter } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "SourceUse">;
const taskByCharacter: Record<SourceCharacter, AIJobTaskType> = {
  fahes: "fahes_generate_quiz",
  khota: "khota_generate_plan",
  rasheed: "rasheed_recommendations",
  kholasa: "kholasa_summary",
  sada: "sada_transcription",
};

export const SourceUseScreen = ({ navigation, route }: Props) => {
  const { sourceId } = route.params;
  const sourceQuery = useStudentSourceQuery(sourceId);
  const capabilitiesQuery = useStudentSourceCapabilitiesQuery(sourceId);
  const createMutation = useCreateAIJobMutation();
  const [pendingCharacter, setPendingCharacter] = useState<SourceCharacter | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const source = sourceQuery.data;
  const capabilities = useMemo(
    () => capabilitiesQuery.data ?? source?.capabilities ?? null,
    [capabilitiesQuery.data, source?.capabilities],
  );

  const runCharacter = async (character: SourceCharacter) => {
    const capability = capabilities?.[character];
    setNotice(null);
    if (!capability) {
      setNotice("لم تصل قدرات هذا المصدر بعد. أعد المحاولة بعد اكتمال التحميل.");
      return;
    }
    if (!capability.available) {
      setNotice(capability.message || "هذه الشخصية غير متاحة لهذا المصدر.");
      return;
    }
    const numericSourceId = Number(sourceId);
    if (!Number.isFinite(numericSourceId)) {
      setNotice("معرّف المصدر غير صالح.");
      return;
    }
    if (character === "fahes" || character === "khota" || character === "rasheed") {
      navigation.navigate("AITaskForm", { character, sourceId });
      return;
    }
    setPendingCharacter(character);
    try {
      const job = await createMutation.mutateAsync({ task_type: taskByCharacter[character], source: numericSourceId });
      navigation.navigate("AIJobProgress", { jobId: job.public_id, label: source?.title });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "تعذر إنشاء المهمة الذكية.");
    } finally {
      setPendingCharacter(null);
    }
  };

  if (sourceQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل المصدر..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (sourceQuery.isError || !source) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={sourceQuery.error?.message ?? "تعذر تحميل هذا المصدر."}
          imageSource={assets.empty.apiError}
          onAction={() => void sourceQuery.refetch()}
          title="تعذر تحميل المصدر"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="h2" weight="bold">
            استخدم المصدر مع شخصية
          </AppText>
          <AppText color="text.secondary" variant="body">
            {source.title}
          </AppText>
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm, flexWrap: "wrap" }}>
            <SourceTypeBadge type={source.source_type} />
            <SourceStatusBadge status={source.status} />
          </View>
        </AppCard>

        {capabilitiesQuery.isLoading ? <AppLoading label="جارٍ جلب قدرات المصدر..." /> : null}
        {capabilitiesQuery.isError ? (
          <AppErrorState
            compact
            description={capabilitiesQuery.error.message}
            onAction={() => void capabilitiesQuery.refetch()}
            title="تعذر جلب القدرات"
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

        {notice ? (
          <AppCard style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }} variant="muted">
            <AppIcon color="text.secondary" name="information-circle-outline" size={18} />
            <AppText style={{ flex: 1 }}>{notice}</AppText>
          </AppCard>
        ) : null}
      </View>
    </AppShell>
  );
};
