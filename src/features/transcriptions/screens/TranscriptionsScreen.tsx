import { ui, uiLocale } from "../../../config/language";
import { CompanionHeading } from "../../characters/components/CompanionRail";
import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AnimatedCard } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppEmptyState, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { useTranscriptionsQuery } from "../api/transcriptionsQueries";
import type { Transcription } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "Transcriptions">;

const TranscriptionStatusBadge = ({ transcription }: { transcription: Transcription }) =>
  transcription.confidence_score === null ? (
    <AppBadge
      icon={<AppIcon color="brand.gold" name="time-outline" size={12} />}
      label={ui("قيد المعالجة")}
      tone="gold"
    />
  ) : (
    <AppBadge
      icon={<AppIcon color="semantic.success" name="checkmark-circle" size={12} />}
      label={ui("جاهز")}
      tone="green"
    />
  );

const ListHeader = () => <CompanionHeading character="sada" title={ui("تفريغ صدى")} />;

const TranscriptionsSkeletonList = () => (
  <View style={{ gap: spacing.md, padding: spacing.lg }}>
    <ListHeader />
    {[0, 1, 2].map((index) => (
      <View key={index} style={{ gap: spacing.sm }}>
        <BaraqSkeleton height={18} width="60%" />
        <BaraqSkeleton height={14} />
        <BaraqSkeleton height={14} width="75%" />
      </View>
    ))}
  </View>
);

export const TranscriptionsScreen = ({ navigation }: Props) => {
  const query = useTranscriptionsQuery();

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background" padding={false}>
        <TranscriptionsSkeletonList />
      </AppShell>
    );
  }

  if (query.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={query.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title={ui("تعذر تحميل التفريغات")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" padding={false}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        data={query.data?.results ?? []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <AppEmptyState
            description={ui("أنشئ تفريغًا من مصدر صوتي مدعوم ليظهر هنا.")}
            imageSource={assets.empty.noResults}
            title={ui("لا توجد تفريغات")}
          />
        }
        ListHeaderComponent={<ListHeader />}
        refreshControl={<RefreshControl onRefresh={() => void query.refetch()} refreshing={query.isRefetching} />}
        renderItem={({ item, index }) => (
          <AnimatedCard
            delay={index * 60}
            onPress={() => navigateTo(navigation, "TranscriptionDetails", { transcriptionId: item.id })}
            style={{ gap: spacing.sm }}
            variant="elevated"
          >
            <View
              style={{
                alignItems: "flex-start",
                flexDirection: getDirectionalRow(),
                gap: spacing.sm,
                justifyContent: "space-between",
              }}
            >
              <AppText style={{ flex: 1 }} variant="title" weight="bold">
                {item.title}
              </AppText>
              <TranscriptionStatusBadge transcription={item} />
            </View>
            <AppText color="text.secondary" numberOfLines={2} variant="bodySmall">
              {item.cleaned_transcript || item.full_transcript}
            </AppText>
            <View
              style={{
                alignItems: "center",
                flexDirection: getDirectionalRow(),
                gap: spacing.sm,
                justifyContent: "space-between",
              }}
            >
              <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.md }}>
                <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
                  <AppIcon
                    color="text.muted"
                    name={item.source ? "link-outline" : "document-outline"}
                    size={13}
                  />
                  <AppText color="text.muted" variant="caption">
                    {new Date(item.created_at).toLocaleDateString(uiLocale())}
                  </AppText>
                </View>
                {item.duration_seconds ? (
                  <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
                    <AppIcon color="text.muted" name="time-outline" size={13} />
                    <AppText color="text.muted" variant="caption">
                      {Math.round(item.duration_seconds)}{" "}{ui("ثانية")}</AppText>
                  </View>
                ) : null}
              </View>
            </View>
          </AnimatedCard>
        )}
      />
    </AppShell>
  );
};
