import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { Conversation } from "../../conversation/Conversation";
import { positive, plain } from "../../conversation/content";
import { SourceStatusBadge, SourceTypeBadge } from "../components";
import { useStudentSourceCapabilitiesQuery, useStudentSourceQuery } from "../api/sourcesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SourceUse">;

export const SourceUseScreen = ({ navigation, route }: Props) => {
  const sourceId = positive(route.params.sourceId);
  const sourceQuery = useStudentSourceQuery(sourceId);
  const capabilitiesQuery = useStudentSourceCapabilitiesQuery(sourceQuery.data?.status === "ready" ? sourceId : undefined);
  const source = sourceQuery.data;
  if (sourceQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جارٍ تحميل المصدر...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (sourceQuery.isError || !source || !sourceId || positive(source.id) !== sourceId) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={ui("تعذر تحميل هذا المصدر.")}
          imageSource={assets.empty.apiError}
          onAction={() => sourceId ? void sourceQuery.refetch() : navigation.goBack()}
          title={ui("تعذر تحميل المصدر")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppText variant="h2" weight="bold">{ui("استخدم المصدر مع شخصية")}</AppText>
          <AppText color="text.secondary" variant="body">
            {plain(source.title, 255)}
          </AppText>
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm, flexWrap: "wrap" }}>
            <SourceTypeBadge type={source.source_type} />
            <SourceStatusBadge status={source.status} />
          </View>
        </AppCard>

        {capabilitiesQuery.isLoading ? <AppLoading label={ui("جارٍ جلب قدرات المصدر...")} /> : null}
        {capabilitiesQuery.isError ? (
          <AppErrorState
            compact
            description={ui("أعد الاتصال ثم حاول مجددًا.")}
            onAction={() => void capabilitiesQuery.refetch()}
            title={ui("تعذر جلب القدرات")}
          />
        ) : null}

        <Conversation
          key={sourceId}
          initial={route.params.assistant}
          summaryId={route.params.summaryId}
          navigation={navigation}
          target={{
            kind: "source",
            id: sourceId,
            ready: source.status === "ready" && capabilitiesQuery.isSuccess && !capabilitiesQuery.isFetching,
            capabilities: capabilitiesQuery.data,
          }}
        />
      </View>
    </AppShell>
  );
};
