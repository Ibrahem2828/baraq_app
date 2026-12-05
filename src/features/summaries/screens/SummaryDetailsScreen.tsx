import React, { useState } from "react";
import { ScrollView, Share, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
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
import { spacing } from "../../../theme";
import { useSummaryQuery } from "../api/summariesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SummaryDetails">;

export const SummaryDetailsScreen = ({ navigation, route }: Props) => {
  const query = useSummaryQuery(route.params.summaryId);
  const [notice, setNotice] = useState<string | null>(null);

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <View style={{ gap: spacing.lg }}>
          <BaraqSkeleton height={28} width="70%" />
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <BaraqSkeleton height={36} width={90} />
            <BaraqSkeleton height={36} width={90} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} width="85%" />
            <BaraqSkeleton height={14} width="60%" />
          </View>
        </View>
      </AppShell>
    );
  }

  if (query.isError || !query.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={query.error?.message ?? "تعذر تحميل الملخص."}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title="تعذر تحميل الملخص"
        />
      </AppShell>
    );
  }

  const summary = query.data;
  const text = summary.detailed_summary || summary.short_summary;
  const isReady = summary.quality_score !== null;
  const sourceId = summary.source;

  const copy = async () => {
    await Clipboard.setStringAsync(text);
    setNotice("تم نسخ النص.");
  };

  const share = async () => {
    await Share.share({ title: summary.title, message: text });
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
              {summary.title}
            </AppText>
            <AppBadge
              icon={
                <AppIcon
                  color={isReady ? "semantic.success" : "brand.gold"}
                  name={isReady ? "checkmark-circle" : "time-outline"}
                  size={12}
                />
              }
              label={isReady ? "جاهز" : "قيد المعالجة"}
              tone={isReady ? "green" : "gold"}
            />
          </View>

          {sourceId ? (
            <AppButton
              leftIcon={<AppIcon color="brand.primary" name="document-attach-outline" size={16} />}
              onPress={() => navigation.navigate("SourceDetails", { sourceId })}
              size="sm"
              style={{ alignSelf: "flex-start" }}
              title="عرض المصدر"
              variant="ghost"
            />
          ) : null}

          {isReady ? (
            <AppProgressBar
              label={`جودة الملخص · ${summary.quality_score}%`}
              progress={(summary.quality_score ?? 0) / 100}
              tone="blue"
            />
          ) : null}
        </View>

        <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
          <AppButton
            leftIcon={<AppIcon color="text.secondary" name="copy-outline" size={16} />}
            onPress={() => void copy()}
            title="نسخ"
            variant="secondary"
          />
          <AppButton
            leftIcon={<AppIcon color="text.secondary" name="share-social-outline" size={16} />}
            onPress={() => void share()}
            title="مشاركة"
            variant="ghost"
          />
        </View>
        {notice ? <AppText color="brand.primary" variant="caption">{notice}</AppText> : null}

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
            <AppIcon color="brand.blue" name="document-text-outline" size={16} />
            <AppText variant="title" weight="bold">
              النص
            </AppText>
          </View>
          <AppText selectable variant="body">
            {text}
          </AppText>
        </AppCard>

        {summary.key_points.length ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title="النقاط الأساسية" />
            {summary.key_points.map((point, index) => (
              <View
                key={`${index}-${point}`}
                style={{ alignItems: "flex-start", flexDirection: getDirectionalRow(), gap: spacing.xs }}
              >
                <AppIcon color="brand.gold" name="sparkles-outline" size={14} style={{ marginTop: 2 }} />
                <AppText color="text.secondary" style={{ flex: 1 }} variant="bodySmall">
                  {point}
                </AppText>
              </View>
            ))}
          </AppCard>
        ) : null}

        {summary.important_terms.length ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title="المصطلحات المهمة" />
            <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.xs }}>
              {summary.important_terms.map((term, index) => (
                <AppBadge key={`${index}-${term}`} label={term} tone="purple" />
              ))}
            </View>
          </AppCard>
        ) : null}
      </ScrollView>
    </AppShell>
  );
};
