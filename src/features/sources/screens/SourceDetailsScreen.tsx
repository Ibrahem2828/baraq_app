import React, { useState } from "react";
import { Alert, Image, Linking, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppSuccessState,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { SourceFileMeta, SourceStatusBadge, SourceTypeBadge } from "../components";
import {
  useDeleteStudentSourceMutation,
  useProcessStudentSourceMutation,
  useStudentSourceQuery,
} from "../api/sourcesQueries";
import { navigateToTab } from "../../../navigation/navigateToTab";

type Props = NativeStackScreenProps<AppStackParamList, "SourceDetails">;

export const SourceDetailsScreen = ({ navigation, route }: Props) => {
  const { sourceId } = route.params;
  const sourceQuery = useStudentSourceQuery(sourceId);
  const processMutation = useProcessStudentSourceMutation();
  const deleteMutation = useDeleteStudentSourceMutation();
  const [processMessage, setProcessMessage] = useState<string | null>(null);

  const source = sourceQuery.data;
  const canProcess = source?.status === "uploaded" || source?.status === "failed";
  const collectionId =
    source?.collection_id ??
    (typeof source?.collection === "string" || typeof source?.collection === "number"
      ? source.collection
      : undefined);

  const processSource = async () => {
    setProcessMessage(null);

    try {
      const response = await processMutation.mutateAsync(sourceId);
      setProcessMessage(response.message || "تم إرسال المصدر للمعالجة.");
      await sourceQuery.refetch();
    } catch {
      // The normalized message is rendered from processMutation.error.
    }
  };

  const confirmDelete = () => {
    Alert.alert("هل تريد حذف هذا المصدر؟", "سيتم حذف المصدر من قائمتك.", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف المصدر",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteMutation.mutateAsync(sourceId);
            if (collectionId) {
              navigation.replace("CollectionDetails", { collectionId });
              return;
            }
            navigateToTab(navigation, "Library");
          } catch {
            // The normalized message is rendered from deleteMutation.error.
          }
        },
      },
    ]);
  };

  const openFile = async () => {
    if (!source?.file_url) {
      Alert.alert("فتح الملف", "فتح الملف داخل التطبيق سيتوفر قريبًا.");
      return;
    }

    const canOpen = await Linking.canOpenURL(source.file_url);
    if (canOpen) {
      await Linking.openURL(source.file_url);
    } else {
      Alert.alert("فتح الملف", "تعذر فتح رابط الملف على هذا الجهاز.");
    }
  };

  if (sourceQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جاري تحميل تفاصيل المصدر..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (sourceQuery.isError || !source) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={sourceQuery.error?.message ?? "تعذر العثور على المصدر."}
          imageSource={assets.empty.apiError}
          onAction={() => void sourceQuery.refetch()}
          title="تعذر تحميل المصدر"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
            <Image resizeMode="contain" source={assets.characters.rasheed.advice} style={{ width: 84, height: 84 }} />
            <View style={{ flex: 1, gap: spacing.sm }}>
              <AppText variant="h2" weight="bold">
                {source.title}
              </AppText>
              {source.description ? (
                <AppText color="text.secondary" variant="body">
                  {source.description}
                </AppText>
              ) : null}
              <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
                <SourceTypeBadge type={source.source_type} />
                <SourceStatusBadge status={source.status} />
              </View>
            </View>
          </View>
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <BaraqSectionHeader showThread={false} title="بيانات الملف" />
          <SourceFileMeta source={source} />
          {source.collection_name ? (
            <View style={{ gap: spacing.xs }}>
              <AppText variant="label" weight="medium">
                المجلد
              </AppText>
              <AppText color="text.secondary" variant="bodySmall">
                {source.collection_name}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        {collectionId ? (
          <AppCard style={{ gap: spacing.md }} variant="muted">
            <BaraqSectionHeader showThread={false} title="هذا المصدر داخل مجلد" />
            <AppText color="text.secondary" variant="bodySmall">
              يمكنك استخدام هذا المصدر وحده أو استخدام المجلد كاملًا.
            </AppText>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="text.primary" name="folder-open-outline" size={16} />}
              onPress={() => navigation.navigate("CollectionDetails", { collectionId })}
              title="فتح المجلد"
              variant="secondary"
            />
          </AppCard>
        ) : null}

        {source.extracted_text_preview ? (
          <AppCard style={{ gap: spacing.md }} variant="muted">
            <BaraqSectionHeader showThread={false} title="معاينة النص المستخرج" />
            <AppText color="text.secondary" variant="bodySmall">
              {source.extracted_text_preview}
            </AppText>
          </AppCard>
        ) : null}

        {source.processing_error ? (
          <AppErrorState compact description={source.processing_error} title="رسالة المعالجة" />
        ) : null}

        {processMessage ? (
          <AppSuccessState compact description={processMessage} title="تمت معالجة الطلب" />
        ) : null}

        {processMutation.isError ? (
          <AppErrorState compact description={processMutation.error.message} title="تعذر معالجة المصدر" />
        ) : null}

        {deleteMutation.isError ? (
          <AppErrorState compact description={deleteMutation.error.message} title="تعذر حذف المصدر" />
        ) : null}

        <View style={{ gap: spacing.sm }}>
          {canProcess ? (
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="text.inverse" name="sync-outline" size={16} />}
              loading={processMutation.isPending}
              onPress={processSource}
              title="معالجة المصدر"
            />
          ) : null}
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="sparkles-outline" size={16} />}
            onPress={() => navigation.navigate("SourceUse", { sourceId })}
            title="استخدام مع الشخصيات"
            variant="secondary"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="open-outline" size={16} />}
            onPress={openFile}
            title="فتح الملف"
            variant="ghost"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="arrow-back-outline" size={16} />}
            onPress={() =>
              collectionId
                ? navigation.navigate("CollectionDetails", { collectionId })
                : navigateToTab(navigation, "Library")
            }
            title={collectionId ? "العودة إلى المجلد" : "العودة إلى مكتبتي"}
            variant="secondary"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="trash-outline" size={16} />}
            loading={deleteMutation.isPending}
            onPress={confirmDelete}
            title="حذف المصدر"
            variant="danger"
          />
        </View>
      </View>
    </AppShell>
  );
};
