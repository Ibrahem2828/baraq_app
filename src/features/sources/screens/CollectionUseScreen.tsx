import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppCard, AppErrorState, AppIcon, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { Conversation } from "../../conversation/Conversation";
import { positive, plain } from "../../conversation/content";
import { useSourceCollectionCapabilitiesQuery, useSourceCollectionQuery } from "../api/sourceCollectionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionUse">;

export const CollectionUseScreen = ({ navigation, route }: Props) => {
  const collectionId = positive(route.params.collectionId);
  const collectionQuery = useSourceCollectionQuery(collectionId);
  const capabilitiesQuery = useSourceCollectionCapabilitiesQuery(collectionQuery.data?.status === "active" ? collectionId : undefined);
  const collection = collectionQuery.data;
  if (collectionQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جارٍ تحميل المجموعة...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (collectionQuery.isError || !collection || !collectionId || positive(collection.id) !== collectionId) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={ui("تعذر تحميل هذه المجموعة.")}
          imageSource={assets.empty.apiError}
          onAction={() => collectionId ? void collectionQuery.refetch() : navigation.goBack()}
          title={ui("تعذر تحميل المجموعة")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppText variant="h2" weight="bold">{ui("استخدم المجموعة مع شخصية")}</AppText>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="text.muted" name="folder-outline" size={15} />
            <AppText color="text.secondary" variant="body">
              {plain(collection.name, 255)}
            </AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
            <AppIcon color="text.muted" name="documents-outline" size={13} />
            <AppText color="text.muted" variant="caption">
              {collection.source_count ?? 0}{" "}{ui("مصادر")}</AppText>
          </View>
        </AppCard>

        {capabilitiesQuery.isLoading ? <AppLoading label={ui("جارٍ جلب قدرات المجموعة...")} /> : null}
        {capabilitiesQuery.isError ? (
          <AppErrorState
            compact
            description={ui("أعد الاتصال ثم حاول مجددًا.")}
            onAction={() => void capabilitiesQuery.refetch()}
            title={ui("تعذر جلب القدرات")}
          />
        ) : null}

        <AppText variant="bodySmall" color="text.secondary">{ui("يستخدم الخادم حتى عشرة ملفات مؤهلة من هذا المجلد بترتيب معرّفاتها.")}</AppText>
        <Conversation
          key={collectionId}
          initial={route.params.assistant}
          summaryId={route.params.summaryId}
          navigation={navigation}
          target={{
            kind: "collection",
            id: collectionId,
            ready: collection.status === "active" && capabilitiesQuery.isSuccess && !capabilitiesQuery.isFetching,
            capabilities: capabilitiesQuery.data,
          }}
        />
      </View>
    </AppShell>
  );
};
