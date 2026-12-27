import { ui } from "../../../config/language";
import React from "react";
import { Alert, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { FadeInView } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { CollectionStats, SourceCard } from "../components";
import {
  useDeleteSourceCollectionMutation,
  useSourceCollectionQuery,
  useSourceCollectionSourcesQuery,
} from "../api/sourceCollectionsQueries";
import { getCollectionSources } from "../utils/sourceFormatters";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { positive } from "../../conversation/content";

type Props = NativeStackScreenProps<AppStackParamList, "CollectionDetails">;

export const CollectionDetailsScreen = ({ navigation, route }: Props) => {
  const collectionId = positive(route.params.collectionId);
  const collectionQuery = useSourceCollectionQuery(collectionId);
  const sourcesQuery = useSourceCollectionSourcesQuery(collectionId);
  const deleteMutation = useDeleteSourceCollectionMutation();

  const collection = collectionQuery.data;
  const queriedSources = getCollectionSources(sourcesQuery.data);
  const sources = queriedSources.length > 0 ? queriedSources : collection?.sources ?? [];

  const confirmDelete = () => {
    Alert.alert(ui("هل تريد حذف هذا المجلد؟"), ui("سيتم حذف المجلد من مكتبتك. تأكد من سلوك الباك مع المصادر داخله قبل الحذف."), [
      { text: "إلغاء", style: "cancel" },
      {
        text: ui("حذف المجلد"),
        style: "destructive",
        onPress: async () => {
          if (!collectionId) return;
          try {
            await deleteMutation.mutateAsync(collectionId);
            navigateToTab(navigation, "Library");
          } catch {
            // Rendered below.
          }
        },
      },
    ]);
  };

  if (collectionQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل المجلد...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (collectionQuery.isError || !collection || !collectionId || positive(collection.id) !== collectionId) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={collectionQuery.error?.message ?? ui("تعذر العثور على المجلد.")}
          imageSource={assets.empty.apiError}
          onAction={() => collectionId ? void collectionQuery.refetch() : navigateToTab(navigation, "Library")}
          title={ui("تعذر تحميل المجلد")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="text.muted" name="folder-outline" size={18} />
              <AppText variant="h2" weight="bold">
                {collection.name}
              </AppText>
            </View>
            {collection.description ? (
              <AppText color="text.secondary" variant="body">
                {collection.description}
              </AppText>
            ) : null}
            {collection.subject_name ? (
              <AppText color="text.muted" variant="caption">{ui("المادة:")}{" "}{collection.subject_name}
              </AppText>
            ) : null}
          </View>
        </AppCard>

        <CollectionStats collection={collection} />

        <View style={{ gap: spacing.sm }}>
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="cloud-upload-outline" size={16} />}
            onPress={() => navigation.navigate("SourceUpload", { collectionId })}
            title={ui("رفع مصدر داخل هذا المجلد")}
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="sparkles-outline" size={16} />}
            onPress={() => navigation.navigate("CollectionUse", { collectionId })}
            title={ui("استخدام مع الشخصيات")}
            variant="secondary"
          />
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <View style={{ flex: 1 }}>
              <AppButton
                fullWidth
                leftIcon={<AppIcon color="brand.primary" name="create-outline" size={16} />}
                onPress={() => navigation.navigate("CollectionEdit", { collectionId })}
                title={ui("تعديل")}
                variant="ghost"
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppButton
                fullWidth
                leftIcon={<AppIcon color="text.inverse" name="trash-outline" size={16} />}
                loading={deleteMutation.isPending}
                onPress={confirmDelete}
                title={ui("حذف")}
                variant="danger"
              />
            </View>
          </View>
        </View>

        {deleteMutation.isError ? (
          <AppErrorState compact description={deleteMutation.error.message} title={ui("تعذر حذف المجلد")} />
        ) : null}

        <View style={{ gap: spacing.md }}>
          <BaraqSectionHeader showThread={false} title={ui("مصادر المجلد")} />
          {sourcesQuery.isLoading ? (
            <View style={{ gap: spacing.md }}>
              <BaraqSkeleton height={100} style={{ borderRadius: radius.xl }} />
              <BaraqSkeleton height={100} style={{ borderRadius: radius.xl }} />
            </View>
          ) : sourcesQuery.isError ? (
            <AppErrorState
              compact
              description={sourcesQuery.error.message}
              onAction={() => void sourcesQuery.refetch()}
              title={ui("تعذر تحميل مصادر المجلد")}
            />
          ) : sources.length === 0 ? (
            <AppEmptyState
              compact
              actionLabel={ui("رفع أول مصدر")}
              description={ui("هذا المجلد فارغ. ارفع ملفًا أو محاضرة ليبدأ برّاق باستخدامها.")}
              onAction={() => navigation.navigate("SourceUpload", { collectionId })}
              title={ui("هذا المجلد فارغ")}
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
        </View>
      </View>
    </AppShell>
  );
};
