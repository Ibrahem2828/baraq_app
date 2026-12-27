import { ui } from "../../../config/language";
import React, { useRef, useState } from "react";
import { Alert, Image, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader } from "../../../design/components";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { plain, positive } from "../../conversation/content";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { SourceFileMeta, SourceStatusBadge, SourceTypeBadge } from "../components";
import {
  useDeleteStudentSourceMutation,
  useProcessStudentSourceMutation,
  useStudentSourceQuery,
} from "../api/sourcesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SourceDetails">;

export const SourceDetailsScreen = ({ navigation, route }: Props) => {
  const sourceId = positive(route.params.sourceId);
  const processing = useRef(false);
  const sourceQuery = useStudentSourceQuery(sourceId);
  const processMutation = useProcessStudentSourceMutation();
  const deleteMutation = useDeleteStudentSourceMutation();
  const [processMessage, setProcessMessage] = useState<string | null>(null);

  const source = sourceQuery.data;
  // Only a failed source can be reprocessed. Uploaded/processing files are polled by the query.
  const canProcess = source?.status === "failed" && !processMessage;
  const collectionId = positive(source?.collection_id ?? source?.collection);
  const processSource = async () => {
    if (!sourceId || processing.current || !canProcess) return;
    processing.current = true;
    setProcessMessage(null);
    try {
      const generation = getSessionGeneration();
      const response = await processMutation.mutateAsync(sourceId);
      if (generation !== getSessionGeneration()) return;
      if (positive(response?.source?.id) !== sourceId || response?.success === false) {
        setProcessMessage(ui("تعذّر تأكيد الطلب. حدّث حالة الملف."));
      } else {
        setProcessMessage(ui("استلم الخادم الطلب. راجع حالة الملف أعلاه."));
      }
    } catch {
      setProcessMessage(null);
    } finally { processing.current = false; }
  };

  const confirmDelete = () => {
    if (!sourceId) return;
    Alert.alert(ui("هل تريد حذف هذا المصدر؟"), ui("سيتم حذف المصدر من قائمتك."), [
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

  if (sourceQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جاري تحميل تفاصيل المصدر...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (sourceQuery.isError || !source || !sourceId || positive(source.id) !== sourceId) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={ui("تعذر العثور على المصدر.")}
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
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
            <Image resizeMode="contain" source={assets.characters.kholasa.reading} style={{ width: 84, height: 84 }} />
            <View style={{ flex: 1, gap: spacing.sm }}>
              <AppText variant="h2" weight="bold">
                {plain(source.title, 255)}
              </AppText>
              {plain(source.description, 1500) ? (
                <AppText color="text.secondary" variant="body">
                  {plain(source.description, 1500)}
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
          <BaraqSectionHeader showThread={false} title={ui("بيانات الملف")} />
          <SourceFileMeta source={{
            original_filename: plain(source.original_filename, 255),
            file_size: Number.isSafeInteger(source.file_size) ? source.file_size : undefined,
            mime_type: plain(source.mime_type, 150),
            extension: plain(source.extension, 20),
            created_at: plain(source.created_at, 50),
            subject_name: plain(source.subject_name, 255),
          }} />
          {plain(source.collection_name, 255) ? (
            <View style={{ gap: spacing.xs }}>
              <AppText variant="label" weight="medium">{ui("المجلد")}</AppText>
              <AppText color="text.secondary" variant="bodySmall">
                {plain(source.collection_name, 255)}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        {collectionId ? (
          <AppCard style={{ gap: spacing.md }} variant="muted">
            <BaraqSectionHeader showThread={false} title={ui("هذا المصدر داخل مجلد")} />
            <AppText color="text.secondary" variant="bodySmall">{ui("يمكنك استخدام هذا المصدر وحده أو استخدام المجلد كاملًا.")}</AppText>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="text.primary" name="folder-open-outline" size={16} />}
              onPress={() => navigation.navigate("CollectionDetails", { collectionId })}
              title={ui("فتح المجلد")}
              variant="secondary"
            />
          </AppCard>
        ) : null}

        {/* The extracted text preview is served by the authenticated API; generated/personal text is rendered as plain text only. */}
        {plain(source.extracted_text_preview, 5000) ? (
          <AppCard style={{ gap: spacing.md }} variant="muted">
            <BaraqSectionHeader showThread={false} title={ui("معاينة النص المستخرج")} />
            <AppText color="text.secondary" variant="bodySmall">
              {plain(source.extracted_text_preview, 5000)}
            </AppText>
          </AppCard>
        ) : null}

        {source.status === "uploaded" || source.status === "processing" ?
          <AppText accessibilityLiveRegion="polite">{ui("الملف في انتظار المعالجة أو قيدها. يمكنك تحديث الحالة يدويًا.")}</AppText> : null}
        {source.processing_error ? (
          <AppErrorState compact description={ui("تعذّر استخراج المحتوى. تحقّق من نوع الملف وحالته.")} title={ui("رسالة المعالجة")} />
        ) : null}

        {processMessage ? (
          <AppText accessibilityLiveRegion="polite">{processMessage}</AppText>
        ) : null}

        {processMutation.isError ? (
          <AppErrorState compact description={ui("حدّث الحالة قبل تكرار طلب المعالجة.")} title={ui("تعذر معالجة المصدر")} />
        ) : null}

        {deleteMutation.isError ? (
          <AppErrorState compact description={ui("حدّث المكتبة للتحقّق من حالة المصدر.")} title={ui("تعذر حذف المصدر")} />
        ) : null}

        <View style={{ gap: spacing.sm }}>
          {canProcess ? (
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="text.inverse" name="sync-outline" size={16} />}
              loading={processMutation.isPending}
              onPress={processSource}
              title={ui("إعادة محاولة معالجة المصدر")}
            />
          ) : null}
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.primary" name="sparkles-outline" size={16} />}
            disabled={source.status !== "ready"}
            onPress={() => navigation.navigate("SourceUse", { sourceId })}
            title={ui("استخدام مع الشخصيات")}
            variant="secondary"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="open-outline" size={16} />}
            loading={sourceQuery.isFetching}
            onPress={() => { setProcessMessage(null); void sourceQuery.refetch(); }}
            title={ui("تحديث الحالة ومعاينة النص")}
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
            title={collectionId ? ui("العودة إلى المجلد") : ui("العودة إلى مكتبتي")}
            variant="secondary"
          />
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="trash-outline" size={16} />}
            loading={deleteMutation.isPending}
            onPress={confirmDelete}
            title={ui("حذف المصدر")}
            variant="danger"
          />
        </View>
      </View>
    </AppShell>
  );
};
