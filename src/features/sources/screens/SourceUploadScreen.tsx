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
import { inferMimeType, sourceFileError } from "../utils/sourceFormatters";

type Props = NativeStackScreenProps<AppStackParamList, "SourceUpload">;

const pickerTypes = [
  "application/pdf",
  "text/plain",
  "image/*",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "audio/*",
];

export const SourceUploadScreen = ({ navigation, route }: Props) => {
  const initialCollectionId = positive(route.params?.collectionId);
  const picking = useRef(false);
  const saving = useRef(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const collectionsQuery = useSourceCollectionsQuery();
  const lockedCollectionQuery = useSourceCollectionQuery(initialCollectionId);
  const uploadMutation = useUploadStudentSourceMutation();
  const ensureProject = useEnsureProjectMutation();
  const uploadCoach = useCoachMarkState("source_upload", !uploadMutation.isPending);
  const [file, setFile] = useState<PickedSourceFile | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [collectionId, setCollectionId] = useState<SourceId | null>(initialCollectionId ?? null);
  const [localError, setLocalError] = useState<string | null>(null);

  const userSubjects = useMemo(() => subjectsQuery.data?.results ?? [], [subjectsQuery.data?.results]);
  const collections = collectionsQuery.data?.results ?? [];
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
      if (!asset) { setLocalError("تعذّر قراءة الملف."); return; }
      const problem = sourceFileError(asset);
      if (problem) { setLocalError(problem); return; }
      setFile({ uri: asset.uri, name: asset.name, mimeType: asset.mimeType, size: asset.size });
      if (!title.trim()) setTitle(asset.name.replace(/\.[^.]+$/, ""));
    } catch {
      setLocalError("تعذّر اختيار الملف. تأكّد من صلاحية الوصول إليه.");
    } finally {
      picking.current = false;
    }
  };

  const upload = async () => {
    if (saving.current || picking.current || unconfirmed) return;
    setLocalError(null);
    if (!file) { setLocalError("اختر ملفًا لرفعه."); return; }
    const problem = sourceFileError(file);
    if (problem) { setLocalError(problem); return; }
    if ((route.params?.collectionId != null && !initialCollectionId) || (collectionId != null && !positive(collectionId))) {
      setLocalError("معرّف المجلد غير صالح."); return;
    }
    if (!title.trim()) {
      setLocalError("اكتب عنوانًا واضحًا للمصدر.");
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
        setLocalError("لم يكتمل تحميل المجلد بعد. حاول مرة أخرى بعد لحظات.");
        return;
      }
      let projectId: string | undefined;
      if (!chosenCollection?.project) {
        const effectiveSubjectId = subjectId ?? chosenCollection?.subject ?? null;
        const { project } = await ensureProject.mutateAsync({
          id: effectiveSubjectId === null ? null : Number(effectiveSubjectId),
          name: userSubjects.find((item) => String(item.subject.id) === String(effectiveSubjectId))?.subject.name,
        });
        projectId = project.public_id;
      }
      const source = await uploadMutation.mutateAsync({
        title: title.trim(),
        project: projectId,
        description: description.trim() || undefined,
        subject: subjectId ?? undefined,
        collection: collectionId ?? undefined,
        file: { uri: file.uri, name: file.name, type: inferMimeType(file.name, file.mimeType) },
      });
      if (generation !== getSessionGeneration() || !navigation.isFocused()) return;
      if (!positive(source?.id)) { setUnconfirmed(true); setLocalError("راجع المكتبة للتأكّد من اكتمال الرفع."); return; }
      if (initialCollectionId) {
        navigation.replace("CollectionDetails", { collectionId: initialCollectionId });
        return;
      }
      navigation.replace("SourceDetails", { sourceId: source.id });
    } catch {
      setUnconfirmed(true);
      setLocalError("لم يتأكد الرفع. تحقّق من المكتبة والاتصال قبل تكراره.");
    } finally {
      saving.current = false;
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <BaraqSectionHeader
          description="ارفع ملفك باسمه الحقيقي وامتداده، ثم اختر المجلد والمادة إن احتجت."
          title={initialCollectionId ? "رفع مصدر إلى هذا المجلد" : "رفع مصدر"}
        />

        <CollectionPicker
          collections={collections}
          loading={collectionsQuery.isLoading || lockedCollectionQuery.isLoading}
          lockedCollectionName={lockedCollectionName}
          onCreate={() => navigation.navigate("CollectionCreate")}
          onSelect={setCollectionId}
          selectedCollectionId={collectionId}
        />

        <BaraqCoachMark
          description="ابدأ باختيار الملف. تظهر الأنواع المدعومة والحد الأقصى للحجم قبل الرفع."
          onDismiss={uploadCoach.dismiss}
          title="أضف مصدرك الدراسي"
          visible={uploadCoach.isReady && uploadCoach.isVisible}
        >
          <BaraqFirstTimePulse enabled={!file && !uploadMutation.isPending} featureId="source_upload_picker">
            <SourceUploadBox error={localError} file={file} onPick={() => void pickFile()} />
          </BaraqFirstTimePulse>
        </BaraqCoachMark>

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput
            maxLength={255}
            label="عنوان المصدر"
            onChangeText={setTitle}
            placeholder="مثال: محاضرة التفاضل الأولى"
            required
            value={title}
          />
          <AppTextInput
            label="وصف اختياري"
            multiline
            onChangeText={setDescription}
            placeholder="ملاحظات قصيرة عن محتوى المصدر"
            value={description}
          />
          <View style={{ gap: spacing.sm }}>
            <AppText variant="label" weight="medium">المادة اختياريًا</AppText>
            {subjectsQuery.isLoading ? (
              <AppText color="text.secondary" variant="bodySmall">جارٍ تحميل المواد...</AppText>
            ) : (
              <View style={{ gap: spacing.sm }}>
                <AppButton
                  fullWidth
                  leftIcon={<AppIcon color="text.primary" name="close-circle-outline" size={16} />}
                  onPress={() => setSubjectId(null)}
                  title={subjectId ? "إلغاء ربط المادة" : "بدون مادة"}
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
              <AppText color="text.secondary" variant="caption">المادة المختارة: {selectedSubjectName}</AppText>
            ) : null}
          </View>
        </AppCard>

        {unconfirmed ? (
          <>
            <AppButton title="مراجعة المكتبة" variant="secondary" onPress={() => navigateToTab(navigation, "Library")} />
            <AppButton
              title="لم أجد الملف، السماح بمحاولة أخرى"
              variant="ghost"
              onPress={() => { setUnconfirmed(false); uploadMutation.reset(); setLocalError(null); }}
            />
          </>
        ) : null}
        {uploadMutation.isPending ? <BaraqLiveProgressLine status="uploading" /> : null}
        {uploadMutation.isError ? (
          <AppErrorState compact description="راجع المكتبة قبل إعادة الرفع." title="تعذر رفع المصدر" />
        ) : null}
        <AppButton
          fullWidth
          leftIcon={<AppIcon color="text.inverse" name="cloud-upload-outline" size={18} />}
          loading={ensureProject.isPending || uploadMutation.isPending}
          disabled={unconfirmed}
          testID="source-upload"
          onPress={() => void upload()}
          title="رفع المصدر"
        />
      </View>
    </AppShell>
  );
};
