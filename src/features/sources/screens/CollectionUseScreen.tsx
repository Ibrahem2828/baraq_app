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
import { LibraryCharacterActions } from "../components";
import { useSourceCollectionCapabilitiesQuery, useSourceCollectionQuery } from "../api/sourceCollectionsQueries";
import type { SourceCharacter } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionUse">;
const taskByCharacter: Record<SourceCharacter, AIJobTaskType> = {
  fahes: "fahes_generate_quiz",
  khota: "khota_generate_plan",
  rasheed: "rasheed_recommendations",
  kholasa: "kholasa_summary",
  sada: "sada_transcription",
};

export const CollectionUseScreen = ({ navigation, route }: Props) => {
  const { collectionId } = route.params;
  const collectionQuery = useSourceCollectionQuery(collectionId);
  const capabilitiesQuery = useSourceCollectionCapabilitiesQuery(collectionId);
  const createMutation = useCreateAIJobMutation();
  const [pendingCharacter, setPendingCharacter] = useState<SourceCharacter | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const collection = collectionQuery.data;
  const capabilities = useMemo(
    () => capabilitiesQuery.data ?? collection?.capabilities ?? null,
    [capabilitiesQuery.data, collection?.capabilities],
  );

  const runCharacter = async (character: SourceCharacter) => {
    const capability = capabilities?.[character];
    setNotice(null);
    if (!capability) {
      setNotice("لم تصل قدرات هذه المجموعة بعد. أعد المحاولة بعد اكتمال التحميل.");
      return;
    }
    if (!capability.available) {
      setNotice(capability.message || "هذه الشخصية غير متاحة لهذه المجموعة.");
      return;
    }
    const numericCollectionId = Number(collectionId);
    if (!Number.isFinite(numericCollectionId)) {
      setNotice("معرّف المجموعة غير صالح.");
      return;
    }
    if (character === "fahes" || character === "khota" || character === "rasheed") {
      navigation.navigate("AITaskForm", { character, collectionId });
      return;
    }
    setPendingCharacter(character);
    try {
      const job = await createMutation.mutateAsync({
        task_type: taskByCharacter[character],
        collection: numericCollectionId,
      });
      navigation.navigate("AIJobProgress", { jobId: job.public_id, label: collection?.name });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "تعذر إنشاء المهمة الذكية.");
    } finally {
      setPendingCharacter(null);
    }
  };

  if (collectionQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل المجموعة..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (collectionQuery.isError || !collection) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={collectionQuery.error?.message ?? "تعذر تحميل هذه المجموعة."}
          imageSource={assets.empty.apiError}
          onAction={() => void collectionQuery.refetch()}
          title="تعذر تحميل المجموعة"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppText variant="h2" weight="bold">
            استخدم المجموعة مع شخصية
          </AppText>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="text.muted" name="folder-outline" size={15} />
            <AppText color="text.secondary" variant="body">
              {collection.name}
            </AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="text.muted" name="documents-outline" size={13} />
            <AppText color="text.muted" variant="caption">
              {collection.source_count ?? 0} مصادر
            </AppText>
          </View>
        </AppCard>

        {capabilitiesQuery.isLoading ? <AppLoading label="جارٍ جلب قدرات المجموعة..." /> : null}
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
          targetType="collection"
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
