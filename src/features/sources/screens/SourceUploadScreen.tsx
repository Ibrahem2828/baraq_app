import { ui } from "../../../config/language";
import React, { useMemo, useRef, useState } from "react";
import { View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import {
  BaraqCoachMark,
  BaraqFirstTimePulse,
  BaraqLiveProgressLine,
  BaraqSectionHeader,
  useCoachMarkState,
} from "../../../design";
import { AppStackParamList } from "../../../navigation/types";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { spacing } from "../../../theme";
import { useEnsureProjectMutation } from "../../projects/api/projectsQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { positive } from "../../conversation/content";
import { useSourceCollectionQuery, useSourceCollectionsQuery } from "../api/sourceCollectionsQueries";
import { useUploadStudentSourceMutation } from "../api/sourcesQueries";
import { CollectionPicker, PickedSourceFile, SourceUploadBox } from "../components";
import type { SourceId } from "../types";
import { useMySubscriptionQuery } from "../../subscriptions/api/subscriptionsQueries";
import { inferMimeType, sourceUploadLimit, sourceFileError } from "../utils/sourceFormatters";

type Props = NativeStackScreenProps<AppStackParamList, "SourceUpload">;

const pickerTypes = [
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/wav", "audio/x-wav",
];

export const SourceUploadScreen = ({ navigation, route }: Props) => {
  const limitBytes = sourceUploadLimit(useMySubscriptionQuery().data?.limits?.max_file_size_mb);
  const initialCollectionId = positive(route.params?.collectionId);
  const picking = useRef(false);
  const saving = useRef(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const collectionsQuery = useSourceCollectionsQuery(route.params?.projectId ? { project: route.params.projectId } : undefined);
  const lockedCollectionQuery = useSourceCollectionQuery(initialCollectionId);
  const controller = useRef<AbortController | null>(null);
  const [progress, setProgress] = useState(0);
  React.useEffect(() => () => controller.current?.abort(), []);
  const uploadMutation = useUploadStudentSourceMutation(() => ({
    signal: controller.current?.signal,
    onProgress: setProgress,
  }));
  const ensureProject = useEnsureProjectMutation();
  const uploadCoach = useCoachMarkState("source_upload", !uploadMutation.isPending);
  const [file, setFile] = useState<PickedSourceFile | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [collectionId, setCollectionId] = useState<SourceId | null>(initialCollectionId ?? null);
  const [localError, setLocalError] = useState<string | null>(null);

  const userSubjects = useMemo(() => subjectsQuery.data?.results ?? [], [subjectsQuery.data?.results]);
  const workspace = route.params?.projectId;
  const collections = (collectionsQuery.data?.results ?? []).filter(item => !workspace || item.project === workspace);
  const lockedCollectionName = initialCollectionId ? lockedCollectionQuery.data?.name : null;
  const selectedSubjectName = useMemo(
    () => userSubjects.find((item) => item.subject.id === subjectId)?.subject.name,
    [subjectId, userSubjects],
  );

  const pickFile = async () => {
    if (picking.current || saving.current) return;
    picking.current = true;
    setLocalError(null);
    const generation = getSessionGeneration();
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: pickerTypes,
        multiple: false,
        copyToCacheDirectory: true,
      });
      if (result.canceled || getSessionGeneration() !== generation || !navigation.isFocused()) return;
      const asset = result.assets[0];
      setUnconfirmed(false);
      setFile(null);
      if (!asset) { setLocalError(ui("تعذّر قراءة الملف.")); return; }
      const problem = sourceFileError(asset, limitBytes);
      if (problem) { setLocalError(problem); return; }
      setFile({ uri: asset.uri, name: asset.name, mimeType: asset.mimeType, size: asset.size });
      if (!title.trim()) setTitle(asset.name.replace(/\.[^.]+$/, ""));
    } catch {
      setLocalError(ui("تعذّر اختيار الملف. تأكّد من صلاحية الوصول إليه."));
    } finally {
      picking.current = false;
    }
  };

  const upload = async () => {
    if (saving.current || picking.current || unconfirmed) return;
    setLocalError(null);
    if (!file) { setLocalError(ui("اختر ملفًا لرفعه.")); return; }
    const problem = sourceFileError(file, limitBytes);
    if (problem) { setLocalError(problem); return; }
    if ((route.params?.collectionId != null && !initialCollectionId) || (collectionId != null && !positive(collectionId))) {
      setLocalError(ui("معرّف المجلد غير صالح.")); return;
    }
    if (!title.trim()) {
      setLocalError(ui("اكتب عنوانًا واضحًا للمصدر."));
      return;
    }

    const generation = getSessionGeneration();
    saving.current = true;
    try {
      // A folder that already has a project carries it to the source. Otherwise the backend still needs one
      // (F-51), so find or create the student's project for the chosen subject.
      const chosenCollection =
        collections.find((item) => String(item.id) === String(collectionId)) ??
        (lockedCollectionQuery.data && String(lockedCollectionQuery.data.id) === String(collectionId)
          ? lockedCollectionQuery.data
          : undefined);
      if (collectionId && !chosenCollection) {
        setLocalError(ui("لم يكتمل تحميل المجلد بعد. حاول مرة أخرى بعد لحظات."));
        return;
      }
      if (workspace && chosenCollection && chosenCollection.project !== workspace) {
        setLocalError(ui("اختر مجلدًا تابعًا للمشروع."));
        return;
      }
      let projectId = chosenCollection?.project ? undefined : workspace;
      if (!workspace && !chosenCollection?.project) {
        const effectiveSubjectId = subjectId ?? chosenCollection?.subject ?? null;
        const { project } = await ensureProject.mutateAsync({
          id: effectiveSubjectId === null ? null : Number(effectiveSubjectId),
          name: userSubjects.find((item) => String(item.subject.id) === String(effectiveSubjectId))?.subject.name,
        });
        projectId = project.public_id;
      }
      if (getSessionGeneration() !== generation || !navigation.isFocused()) return;
      controller.current = new AbortController();
      setProgress(0);
      const source = await uploadMutation.mutateAsync({
        title: title.trim(),
        project: projectId,
        description: description.trim() || undefined,
        subject: subjectId ?? undefined,
        collection: collectionId ?? undefined,
        file: { uri: file.uri, name: file.name, type: inferMimeType(file.name, file.mimeType) },
      });
      if (generation !== getSessionGeneration() || !navigation.isFocused()) return;
      if (!positive(source?.id)) { setUnconfirmed(true); setLocalError(ui("راجع المكتبة للتأكّد من اكتمال الرفع.")); return; }
      if (initialCollectionId) {
        navigation.replace("CollectionDetails", { collectionId: initialCollectionId });
        return;
      }
      navigation.replace("SourceDetails", { sourceId: source.id });
    } catch {
      if (getSessionGeneration() !== generation || !navigation.isFocused()) return;
      setUnconfirmed(true);
      setLocalError(controller.current?.signal.aborted ? ui("أُوقف الإرسال من الجهاز. راجع المكتبة قبل إعادة المحاولة.") : ui("لم يتأكد الرفع. تحقّق من المكتبة والاتصال قبل تكراره."));
    } finally {
      controller.current = null;
      saving.current = false;
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description={ui("ارفع ملفك باسمه الحقيقي وامتداده، ثم اختر المجلد والمادة إن احتجت.")}
          title={initialCollectionId ? ui("رفع مصدر إلى هذا المجلد") : ui("رفع مصدر")}
        />

        <CollectionPicker
          collections={collections}
          loading={collectionsQuery.isLoading || lockedCollectionQuery.isLoading}
          lockedCollectionName={lockedCollectionName}
          onCreate={() => navigation.navigate("CollectionCreate", workspace ? { projectId: workspace } : undefined)}
          onSelect={setCollectionId}
          selectedCollectionId={collectionId}
        />

        <BaraqCoachMark
          description={ui("ابدأ باختيار الملف. تظهر الأنواع المدعومة والحد الأقصى للحجم قبل الرفع.")}
          onDismiss={uploadCoach.dismiss}
          title={ui("أضف مصدرك الدراسي")}
          visible={uploadCoach.isReady && uploadCoach.isVisible}
        >
          <BaraqFirstTimePulse enabled={!file && !uploadMutation.isPending} featureId="source_upload_picker">
            <SourceUploadBox limitBytes={limitBytes} error={localError} file={file} onPick={() => void pickFile()} />
          </BaraqFirstTimePulse>
        </BaraqCoachMark>

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput
            maxLength={255}
            label={ui("عنوان المصدر")}
            onChangeText={setTitle}
            placeholder={ui("مثال: محاضرة التفاضل الأولى")}
            required
            value={title}
          />
          <AppTextInput
            label={ui("وصف اختياري")}
            multiline
            onChangeText={setDescription}
            placeholder={ui("ملاحظات قصيرة عن محتوى المصدر")}
            value={description}
          />
          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">{ui("المادة اختياريًا")}</AppText>
            {subjectsQuery.isLoading ? (
              <AppText color="text.secondary" variant="bodySmall">{ui("جارٍ تحميل المواد...")}</AppText>
            ) : (
              <View style={{ gap: spacing.sm }}>
                <AppButton
                  fullWidth
                  leftIcon={<AppIcon color="text.primary" name="close-circle-outline" size={16} />}
                  onPress={() => setSubjectId(null)}
                  title={subjectId ? ui("إلغاء ربط المادة") : ui("بدون مادة")}
                  variant={subjectId ? "ghost" : "secondary"}
                />
                {userSubjects.map((item) => {
                  const isSelected = subjectId === item.subject.id;
                  return (
                    <AppButton
                      key={item.id}
                      fullWidth
                      leftIcon={<AppIcon color={isSelected ? "text.inverse" : "text.secondary"} name="book-outline" size={16} />}
                      onPress={() => setSubjectId(item.subject.id)}
                      title={item.subject.name}
                      variant={isSelected ? "primary" : "secondary"}
                    />
                  );
                })}
              </View>
            )}
            {selectedSubjectName ? (
              <AppText color="text.secondary" variant="caption">{ui("المادة المختارة:")}{" "}{selectedSubjectName}</AppText>
            ) : null}
          </View>
        </AppCard>

        {unconfirmed ? (
          <>
            <AppButton title={ui("مراجعة المكتبة")} variant="secondary" onPress={() => navigateToTab(navigation, "Library")} />
            <AppButton
              title={ui("لم أجد الملف، السماح بمحاولة أخرى")}
              variant="ghost"
              onPress={() => { setUnconfirmed(false); uploadMutation.reset(); setLocalError(null); }}
            />
          </>
        ) : null}
        {uploadMutation.isPending ? <View style={{ gap: spacing.sm }}>
          <BaraqLiveProgressLine status="uploading" />
          <AppText accessibilityLiveRegion="polite">{progress < 1 ? Math.floor(progress * 100) + "%" : ui("بانتظار تأكيد الخادم")}</AppText>
          <AppButton title={ui("إيقاف الرفع")} variant="outline" onPress={() => controller.current?.abort()} />
        </View> : null}
        {uploadMutation.isError ? (
          <AppErrorState compact description={ui("راجع المكتبة قبل إعادة الرفع.")} title={ui("تعذر رفع المصدر")} />
        ) : null}
        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="cloud-upload-outline" size={18} />}
          loading={ensureProject.isPending || uploadMutation.isPending}
          disabled={unconfirmed}
          testID="source-upload"
          onPress={() => void upload()}
          title={ui("رفع المصدر")}
        />
      </View>
    </AppShell>
  );
};
