import { ui } from "../../../config/language";
import React, { useEffect, useMemo, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
import type { SourceStatus, SourceType, StudentSource, StudentSourceCollection } from "../types";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };
type SourceTypeFilter = "all" | SourceType;
type SourceStatusFilter = "all" | SourceStatus;
type LibraryRow =
  | { kind: "collection"; value: StudentSourceCollection }
  | { kind: "source"; value: StudentSource }
  | { kind: "sources-header" };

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
  const insets = useSafeAreaInsets();
  const showResults = !isLoading && !hasError && (!isEmpty || hasFilters);
  const rows: LibraryRow[] = showResults ? [
    ...collections.map((value): LibraryRow => ({ kind: "collection", value })),
    { kind: "sources-header" },
    ...sources.map((value): LibraryRow => ({ kind: "source", value })),
  ] : [];

  const resetFilters = () => {
    setSearch("");
    setSourceType("all");
    setStatus("all");
    setPage(1);
  };

  return (
    <AppShell
      backgroundColor="surface.background"
    >
      <FlatList
      testID="sources-list"
      data={rows}
      keyExtractor={(row) => row.kind === "sources-header" ? row.kind : `${row.kind}-${row.value.id}`}
      contentContainerStyle={{ flexGrow: 1, gap: spacing.md, paddingBottom: spacing["2xl"] + insets.bottom }}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          onRefresh={() => {
            void collectionsQuery.refetch();
            void sourcesQuery.refetch();
          }}
          refreshing={collectionsQuery.isRefetching || sourcesQuery.isRefetching}
        />
      }
      ListHeaderComponent={<View style={{ gap: spacing["2xl"] }}>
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
          title={ui("تعذر تحميل المكتبة")}
        />
      ) : isEmpty && !hasFilters ? (
        <AppEmptyState
          actionLabel={ui("إنشاء مجلد")}
          description={ui("أنشئ مجلدًا باسم المادة أو المحاضرة، ثم ارفع ملفاتك داخله.")}
          imageSource={assets.empty.noResults}
          onAction={() => navigation.navigate("CollectionCreate")}
          onSecondaryAction={() => navigation.navigate("SourceUpload")}
          secondaryActionLabel={ui("رفع مصدر بدون مجلد")}
          title={ui("ابدأ بتنظيم مصادر دراستك")}
        />
      ) : null}
      {showResults ? (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader
              action={
                <AppButton
                  leftIcon={<AppIcon color="brand.primary" name="add-circle-outline" size={16} />}
                  onPress={() => navigation.navigate("CollectionCreate")}
                  size="sm"
                  title={ui("إنشاء مجلد")}
                  variant="ghost"
                />
              }
              showThread={false}
              title={ui("مجلداتي")}
            />

            {collections.length === 0 ? (
              <AppEmptyState
                compact
                actionLabel={ui("إنشاء مجلد")}
                description={ui("المجلدات تجعل ملفات كل مادة أو مشروع في مكان واحد.")}
                onAction={() => navigation.navigate("CollectionCreate")}
                title={ui("لا توجد مجلدات بعد")}
              />
            ) : null}
          </View>
      ) : null}
      </View>}
      renderItem={({ item, index }) => item.kind === "collection" ? (
        <FadeInView delay={Math.min(index, 6) * 60}>
          <CollectionCard collection={item.value} onPress={() => navigation.navigate("CollectionDetails", { collectionId: item.value.id })} />
        </FadeInView>
      ) : item.kind === "source" ? (
        <FadeInView delay={Math.min(index, 6) * 60}>
          <SourceCard source={item.value} onPress={() => navigation.navigate("SourceDetails", { sourceId: item.value.id })} />
        </FadeInView>
      ) : (
          <View style={{ gap: spacing.md }}>
            <BaraqSectionHeader
              action={
                <AppButton
                  leftIcon={<AppIcon color="brand.primary" name="cloud-upload-outline" size={16} />}
                  onPress={() => navigation.navigate("SourceUpload")}
                  size="sm"
                  title={ui("رفع مصدر")}
                  variant="ghost"
                />
              }
              showThread={false}
              title={ui("المصادر")}
            />

            <AppTextInput
              accessibilityLabel={ui("البحث في المصادر")}
              onChangeText={setSearch}
              placeholder={ui("ابحث باسم المصدر أو محتواه")}
              value={search}
            />

            <View style={{ gap: spacing.xs }}>
              <AppText color="text.secondary" variant="caption">{ui("نوع المصدر")}</AppText>
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                {sourceTypeFilters.map((filter) => (
                  <AppChip
                    key={filter.value}
                    label={ui(filter.label)}
                    onPress={() => setSourceType(filter.value)}
                    selected={sourceType === filter.value}
                  />
                ))}
              </View>
            </View>

            <View style={{ gap: spacing.xs }}>
              <AppText color="text.secondary" variant="caption">{ui("حالة المعالجة")}</AppText>
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                {sourceStatusFilters.map((filter) => (
                  <AppChip
                    key={filter.value}
                    label={ui(filter.label)}
                    onPress={() => setStatus(filter.value)}
                    selected={status === filter.value}
                  />
                ))}
              </View>
            </View>

            {sourcesQuery.isFetching && !sourcesQuery.isLoading ? <AppLoading label={ui("جارٍ تحديث المصادر...")} /> : null}

            {sources.length === 0 ? (
              <AppEmptyState
                compact
                actionLabel={hasFilters ? ui("مسح عوامل التصفية") : ui("رفع مصدر")}
                description={hasFilters ? ui("لم نجد مصدرًا يطابق بحثك أو عوامل التصفية.") : ui("ارفع مصدرًا لبدء استخدام الشخصيات الذكية.")}
                onAction={hasFilters ? resetFilters : () => navigation.navigate("SourceUpload")}
                title={hasFilters ? ui("لا توجد نتائج") : ui("لا توجد مصادر بعد")}
              />
            ) : null}
          </View>
      )}
      ListFooterComponent={showResults && resultCount > 10 ? (
              <View style={{ alignItems: "center", gap: spacing.sm }}>
                <AppText color="text.secondary" variant="caption">{ui("صفحة")}{" "}{page} · {resultCount}{" "}{ui("مصدرًا")}</AppText>
                <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
                  <AppButton
                    disabled={!sourcesQuery.data?.previous || sourcesQuery.isFetching}
                    onPress={() => setPage((current) => Math.max(1, current - 1))}
                    size="sm"
                    title={ui("السابق")}
                    variant="secondary"
                  />
                  <AppButton
                    disabled={!sourcesQuery.data?.next || sourcesQuery.isFetching}
                    onPress={() => setPage((current) => current + 1)}
                    size="sm"
                    title={ui("التالي")}
                    variant="secondary"
                  />
                </View>
              </View>
      ) : null}
      />
    </AppShell>
  );
};
