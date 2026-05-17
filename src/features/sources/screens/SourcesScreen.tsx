import React from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppEmptyState, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import {
  CollectionCard,
  CollectionHero,
  LibraryQuickActions,
  SourceCard,
} from "../components";
import { useSourceCollectionsQuery } from "../api/sourceCollectionsQueries";
import { useStudentSourcesQuery } from "../api/sourcesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Sources">;

export const SourcesScreen = ({ navigation }: Props) => {
  const collectionsQuery = useSourceCollectionsQuery();
  const sourcesQuery = useStudentSourcesQuery();

  const collections = collectionsQuery.data?.results ?? [];
  const sources = sourcesQuery.data?.results ?? [];
  const latestSources = sources.slice(0, 5);
  const isLoading = collectionsQuery.isLoading || sourcesQuery.isLoading;
  const hasError = collectionsQuery.isError || sourcesQuery.isError;
  const isEmpty = collections.length === 0 && sources.length === 0;

  return (
    <AppShell backgroundColor="surface.background" contentContainerStyle={{ gap: spacing["2xl"] }} scroll>
      <CollectionHero />

      <LibraryQuickActions
        onCreateCollection={() => navigation.navigate("CollectionCreate")}
        onUploadSource={() => navigation.navigate("SourceUpload")}
      />

      {isLoading ? (
        <AppLoading label="جاري تحميل مكتبتك الدراسية..." size="large" />
      ) : hasError ? (
        <AppErrorState
          description={collectionsQuery.error?.message ?? sourcesQuery.error?.message}
          imageSource={assets.empty.apiError}
          onAction={() => {
            void collectionsQuery.refetch();
            void sourcesQuery.refetch();
          }}
          title="تعذر تحميل المكتبة"
        />
      ) : isEmpty ? (
        <AppEmptyState
          actionLabel="إنشاء مجلد"
          description="أنشئ مجلدًا باسم المادة أو المحاضرة، ثم ارفع ملفاتك داخله."
          imageSource={assets.empty.noResults}
          onAction={() => navigation.navigate("CollectionCreate")}
          onSecondaryAction={() => navigation.navigate("SourceUpload")}
          secondaryActionLabel="رفع مصدر بدون مجلد"
          title="ابدأ بتنظيم مصادر دراستك"
        />
      ) : (
        <>
          <View style={{ gap: spacing.md }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", justifyContent: "space-between" }}>
              <AppText variant="title" weight="bold">
                مجلداتي
              </AppText>
              <AppButton
                onPress={() => navigation.navigate("CollectionCreate")}
                size="sm"
                title="إنشاء مجلد"
                variant="ghost"
              />
            </View>

            {collections.length === 0 ? (
              <AppEmptyState
                compact
                actionLabel="إنشاء مجلد"
                description="المجلدات تجعل ملفات كل مادة أو مشروع في مكان واحد."
                onAction={() => navigation.navigate("CollectionCreate")}
                title="لا توجد مجلدات بعد"
              />
            ) : (
              collections.map((collection) => (
                <CollectionCard
                  collection={collection}
                  key={collection.id}
                  onPress={() => navigation.navigate("CollectionDetails", { collectionId: collection.id })}
                />
              ))
            )}
          </View>

          <View style={{ gap: spacing.md }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", justifyContent: "space-between" }}>
              <AppText variant="title" weight="bold">
                آخر المصادر
              </AppText>
              <AppButton
                onPress={() => navigation.navigate("SourceUpload")}
                size="sm"
                title="رفع مصدر"
                variant="ghost"
              />
            </View>

            {latestSources.length === 0 ? (
              <AppEmptyState
                compact
                actionLabel="رفع مصدر"
                description="ارفع مصدرًا داخل مجلد أو بدون مجلد."
                onAction={() => navigation.navigate("SourceUpload")}
                title="لا توجد مصادر بعد"
              />
            ) : (
              latestSources.map((source) => (
                <SourceCard
                  key={source.id}
                  onPress={() => navigation.navigate("SourceDetails", { sourceId: source.id })}
                  source={source}
                />
              ))
            )}
          </View>
        </>
      )}
    </AppShell>
  );
};
