import { ui , uiFormat } from "../../../config/language";
import React, { useMemo, useState } from "react";
import { ScrollView, Share, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppProgressBar,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { useTranscriptionQuery } from "../api/transcriptionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "TranscriptionDetails">;

export const TranscriptionDetailsScreen = ({ navigation, route }: Props) => {
  const query = useTranscriptionQuery(route.params.transcriptionId);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const transcription = query.data;
  const transcript = transcription?.cleaned_transcript || transcription?.full_transcript || "";

  const matchingSegments = useMemo(() => {
    if (!transcription) return [];
    const normalized = search.trim().toLocaleLowerCase();
    return normalized
      ? transcription.segments.filter((segment) =>
          String(segment.text ?? "").toLocaleLowerCase().includes(normalized),
        )
      : transcription.segments;
  }, [search, transcription]);

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <View style={{ gap: spacing.lg }}>
          <BaraqSkeleton height={28} width="70%" />
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <BaraqSkeleton height={36} width={90} />
            <BaraqSkeleton height={36} width={90} />
          </View>
          <BaraqSkeleton height={44} />
          <View style={{ gap: spacing.sm }}>
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} width="70%" />
          </View>
        </View>
      </AppShell>
    );
  }

  if (query.isError || !transcription) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={query.error?.message ?? ui("تعذر تحميل التفريغ.")}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title={ui("تعذر تحميل التفريغ")}
        />
      </AppShell>
    );
  }

  const isReady = transcription.confidence_score !== null;
  const sourceId = transcription.source;

  const copy = async () => {
    await Clipboard.setStringAsync(transcript);
    setNotice("تم نسخ النص.");
  };

  const share = async () => {
    await Share.share({ title: transcription.title, message: transcript });
  };

  return (
    <AppShell backgroundColor="surface.background">
      <ScrollView contentContainerStyle={{ gap: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          <View
            style={{
              alignItems: "center",
              flexDirection: getDirectionalRow(),
              gap: spacing.sm,
              justifyContent: "space-between",
            }}
          >
            <AppText style={{ flex: 1 }} variant="h2" weight="bold">
              {transcription.title}
            </AppText>
            <AppBadge
              icon={
                <AppIcon
                  color={isReady ? "semantic.success" : "brand.gold"}
                  name={isReady ? "checkmark-circle" : "time-outline"}
                  size={12}
                />
              }
              label={isReady ? ui("جاهز") : ui("قيد المعالجة")}
              tone={isReady ? "green" : "gold"}
            />
          </View>

          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            {sourceId ? (
              <AppButton
                leftIcon={<AppIcon color="brand.primary" name="document-attach-outline" size={16} />}
                onPress={() => navigateTo(navigation, "SourceDetails", { sourceId })}
                size="sm"
                title={ui("عرض المصدر")}
                variant="ghost"
              />
            ) : null}
            {transcription.duration_seconds ? (
              <AppBadge
                icon={<AppIcon color="text.secondary" name="time-outline" size={12} />}
                label={uiFormat("{0} ثانية", Math.round(transcription.duration_seconds))}
                tone="neutral"
              />
            ) : null}
            {transcription.language ? (
              <AppBadge
                icon={<AppIcon color="brand.blue" name="language-outline" size={12} />}
                label={transcription.language}
                tone="blue"
              />
            ) : null}
          </View>

          {isReady ? (
            <AppProgressBar
              label={uiFormat("دقة التفريغ · {0}%", transcription.confidence_score)}
              progress={(transcription.confidence_score ?? 0) / 100}
              tone="purple"
            />
          ) : null}
        </View>

        <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
          <AppButton
            leftIcon={<AppIcon color="text.secondary" name="copy-outline" size={16} />}
            onPress={() => void copy()}
            title={ui("نسخ")}
            variant="secondary"
          />
          <AppButton
            leftIcon={<AppIcon color="text.secondary" name="share-social-outline" size={16} />}
            onPress={() => void share()}
            title={ui("مشاركة")}
            variant="ghost"
          />
        </View>
        {notice ? <AppText color="brand.primary" variant="caption">{notice}</AppText> : null}

        <AppTextInput
          label={ui("البحث في النص")}
          leftElement={<AppIcon color="text.muted" name="search-outline" size={16} />}
          onChangeText={setSearch}
          placeholder={ui("اكتب كلمة أو عبارة")}
          value={search}
        />

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
            <AppIcon color="characters.sada" name="mic-outline" size={16} />
            <AppText variant="title" weight="bold">{ui("النص الكامل")}</AppText>
          </View>
          <AppText selectable variant="body">
            {transcript}
          </AppText>
        </AppCard>

        {matchingSegments.length ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("المقاطع")} />
            {matchingSegments.map((segment, index) => (
              <View
                key={`${index}-${String(segment.start ?? "")}`}
                style={{ alignItems: "flex-start", flexDirection: getDirectionalRow(), gap: spacing.xs }}
              >
                <AppIcon color="text.muted" name="pulse-outline" size={13} style={{ marginTop: 2 }} />
                <View style={{ flex: 1, gap: spacing.xs }}>
                  <AppText color="text.muted" variant="caption">
                    {segment.start !== undefined ? uiFormat("{0} ثانية", segment.start) : ""}
                  </AppText>
                  <AppText color="text.secondary" variant="bodySmall">
                    {String(segment.text ?? "")}
                  </AppText>
                </View>
              </View>
            ))}
          </AppCard>
        ) : search ? (
          <AppText color="text.muted" variant="bodySmall">{ui("لا توجد نتائج مطابقة.")}</AppText>
        ) : null}
      </ScrollView>
    </AppShell>
  );
};
