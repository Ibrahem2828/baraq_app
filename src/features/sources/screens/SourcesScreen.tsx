import React, { useEffect, useMemo, useState } from "react";
import { RefreshControl, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { FadeInView } from "../../../components/animated";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import {
  CollectionCard,
  CollectionHero,
  LibraryQuickActions,
  SourceCard,
} from "../components";
import { useSourceCollectionsQuery } from "../api/sourceCollectionsQueries";
import { useStudentSourcesQuery } from "../api/sourcesQueries";
import type { SourceStatus, SourceType } from "../types";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };
type SourceTypeFilter = "all" | SourceType;
type SourceStatusFilter = "all" | SourceStatus;

const sourceTypeFilters: { label: string; value: SourceTypeFilter }[] = [
  { label: "الكل", value: "all" },
  { label: "PDF", value: "pdf" },
  { label: "مستند", value: "document" },
  { label: "صورة", value: "image" },
  { label: "صوت", value: "audio" },
];

const sourceStatusFilters: { label: string; value: SourceStatusFilter }[] = [
  { label: "كل الحالات", value: "all" },
  { label: "جاهز", value: "ready" },
  { label: "قيد المعالجة", value: "processing" },
  { label: "فشل", value: "failed" },
];

export const SourcesScreen = ({ navigation }: Props) => {
  const collectionsQuery = useSourceCollectionsQuery();
  const [search, setSearch] = useState("");
  const [sourceType, setSourceType] = useState<SourceTypeFilter>("all");
  const [status, setStatus] = useState<SourceStatusFilter>("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sourceType, status]);

  const sourceFilters = useMemo(
    () => ({
      page,
      page_size: 10,
      ordering: "-created_at" as const,
      search: debouncedSearch || undefined,
      source_type: sourceType === "all" ? undefined : sourceType,
      status: status === "all" ? undefined : status,
    }),
    [debouncedSearch, page, sourceType, status],
  );
  const sourcesQuery = useStudentSourcesQuery(sourceFilters);

  const collections = collectionsQuery.data?.results ?? [];
  const sources = sourcesQuery.data?.results ?? [];
  const isLoading = collectionsQuery.isLoading || sourcesQuery.isLoading;
  const hasError = collectionsQuery.isError || sourcesQuery.isError;
  const isEmpty = collections.length === 0 && sources.length === 0;
  const hasFilters = Boolean(search.trim()) || sourceType !== "all" || status !== "all";
  const resultCount = sourcesQuery.data?.count ?? sources.length;

  const resetFilters = () => {
    setSearch("");
    setSourceType("all");
    setStatus("all");
    setPage(1);
  };

  return (
    <AppShell
      backgroundColor="surface.background"
      contentContainerStyle={{ gap: spacing["2xl"] }}
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            void collectionsQuery.refetch();
            void sourcesQuery.refetch();
          }}
          refreshing={collectionsQuery.isRefetching || sourcesQuery.isRefetching}
        />
      }
      scroll
    >
      <CollectionHero />

      <LibraryQuickActions
        onCreateCollection={() => navigation.navigate("CollectionCreate")}
        onUploadSource={() => navigation.navigate("SourceUpload")}
      />

      {isLoading ? (
        <View style={{ gap: spacing.md }}>
          <BaraqSkeleton height={110} style={{ borderRadius: radius.xl }} />
          <BaraqSkeleton height={110} style={{ borderRadius: radius.xl }} />
          <BaraqSkeleton height={110} style={{ borderRadius: radius.xl }} />
        </View>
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
      ) : isEmpty && !hasFilters ? (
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
            <BaraqSectionHeader
              action={
                <AppButton
                  leftIcon={<AppIcon color="brand.primary" name="add-circle-outline" size={16} />}
                  onPress={() => navigation.navigate("CollectionCreate")}
                  size="sm"
                  title="إنشاء مجلد"
                  variant="ghost"
                />
              }
              showThread={false}
              title="مجلداتي"
            />

            {collections.length === 0 ? (
              <AppEmptyState
                compact
                actionLabel="إنشاء مجلد"
                description="المجلدات تجعل ملفات كل مادة أو مشروع في مكان واحد."
                onAction={() => navigation.navigate("CollectionCreate")}
                title="لا توجد مجلدات بعد"
              />
            ) : (
              collections.map((collection, index) => (
                <FadeInView delay={index * 60} key={collection.id}>
                  <CollectionCard
                    collection={collection}
                    onPress={() => navigation.navigate("CollectionDetails", { collectionId: collection.id })}
                  />
                </FadeInView>
              ))
            )}
          </View>

          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader
              action={
                <AppButton
                  leftIcon={<AppIcon color="brand.primary" name="cloud-upload-outline" size={16} />}
                  onPress={() => navigation.navigate("SourceUpload")}
                  size="sm"
                  title="رفع مصدر"
                  variant="ghost"
                />
              }
              showThread={false}
              title="المصادر"
            />

            <AppTextInput
              accessibilityLabel="البحث في المصادر"
              onChangeText={setSearch}
              placeholder="ابحث باسم المصدر أو محتواه"
              value={search}
            />

            <View style={{ gap: spacing.xs }}>
              <AppText color="text.secondary" variant="caption">نوع المصدر</AppText>
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                {sourceTypeFilters.map((filter) => (
                  <AppChip
                    key={filter.value}
                    label={filter.label}
                    onPress={() => setSourceType(filter.value)}
                    selected={sourceType === filter.value}
                  />
                ))}
              </View>
            </View>

            <View style={{ gap: spacing.xs }}>
              <AppText color="text.secondary" variant="caption">حالة المعالجة</AppText>
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                {sourceStatusFilters.map((filter) => (
                  <AppChip
                    key={filter.value}
                    label={filter.label}
                    onPress={() => setStatus(filter.value)}
                    selected={status === filter.value}
                  />
                ))}
              </View>
            </View>

            {sourcesQuery.isFetching && !sourcesQuery.isLoading ? <AppLoading label="جارٍ تحديث المصادر..." /> : null}

            {sources.length === 0 ? (
              <AppEmptyState
                compact
                actionLabel={hasFilters ? "مسح عوامل التصفية" : "رفع مصدر"}
                description={hasFilters ? "لم نجد مصدرًا يطابق بحثك أو عوامل التصفية." : "ارفع مصدرًا لبدء استخدام الشخصيات الذكية."}
                onAction={hasFilters ? resetFilters : () => navigation.navigate("SourceUpload")}
                title={hasFilters ? "لا توجد نتائج" : "لا توجد مصادر بعد"}
              />
            ) : (
              sources.map((source, index) => (
                <FadeInView delay={index * 60} key={source.id}>
                  <SourceCard
                    onPress={() => navigation.navigate("SourceDetails", { sourceId: source.id })}
                    source={source}
                  />
                </FadeInView>
              ))
            )}

            {resultCount > 10 ? (
              <View style={{ alignItems: "center", gap: spacing.sm }}>
                <AppText color="text.secondary" variant="caption">
                  صفحة {page} · {resultCount} مصدرًا
                </AppText>
                <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
                  <AppButton
                    disabled={!sourcesQuery.data?.previous || sourcesQuery.isFetching}
                    onPress={() => setPage((current) => Math.max(1, current - 1))}
                    size="sm"
                    title="السابق"
                    variant="secondary"
                  />
                  <AppButton
                    disabled={!sourcesQuery.data?.next || sourcesQuery.isFetching}
                    onPress={() => setPage((current) => current + 1)}
                    size="sm"
                    title="التالي"
                    variant="secondary"
                  />
                </View>
              </View>
            ) : null}
          </View>
        </>
      )}
    </AppShell>
  );
};