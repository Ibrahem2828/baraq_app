import React, { useMemo, useState } from "react";
import { View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppSuccessState, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { SourceUploadBox, PickedSourceFile } from "../components";
import { useUploadStudentSourceMutation } from "../api/sourcesQueries";
import {
  inferMimeType,
  isSupportedSourceFile,
  MAX_SOURCE_FILE_SIZE_BYTES,
} from "../utils/sourceFormatters";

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

export const SourceUploadScreen = ({ navigation }: Props) => {
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const uploadMutation = useUploadStudentSourceMutation();
  const [file, setFile] = useState<PickedSourceFile | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploadedSourceId, setUploadedSourceId] = useState<number | string | null>(null);

  const userSubjects = subjectsQuery.data?.results ?? [];

  const selectedSubjectName = useMemo(
    () => userSubjects.find((item) => item.subject.id === subjectId)?.subject.name,
    [subjectId, userSubjects],
  );

  const pickFile = async () => {
    setLocalError(null);

    const result = await DocumentPicker.getDocumentAsync({
      type: pickerTypes,
      multiple: false,
      copyToCacheDirectory: true,
    });

    if (result.canceled) {
      return;
    }

    const asset = result.assets[0];

    if (!asset) {
      setLocalError("تعذر قراءة الملف المختار.");
      return;
    }

    if (!isSupportedSourceFile(asset.name, asset.mimeType)) {
      setLocalError("نوع الملف غير مدعوم حاليًا.");
      return;
    }

    if (typeof asset.size === "number" && asset.size > MAX_SOURCE_FILE_SIZE_BYTES) {
      setLocalError("حجم الملف أكبر من الحد المسموح 25MB.");
      return;
    }

    setFile({
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType,
      size: asset.size,
    });

    if (!title.trim()) {
      setTitle(asset.name.replace(/\.[^.]+$/, ""));
    }
  };

  const upload = async () => {
    setLocalError(null);
    setUploadedSourceId(null);

    if (!file) {
      setLocalError("يجب اختيار ملف أولًا.");
      return;
    }

    if (!title.trim()) {
      setLocalError("اكتب عنوانًا واضحًا للمصدر.");
      return;
    }

    try {
      const source = await uploadMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        subject: subjectId ?? undefined,
        file: {
          uri: file.uri,
          name: file.name,
          type: inferMimeType(file.name, file.mimeType),
        },
      });

      setUploadedSourceId(source.id);
      navigation.replace("SourceDetails", { sourceId: source.id });
    } catch {
      // React Query exposes the normalized message through uploadMutation.error.
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing["2xl"] }}>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="h2" weight="bold">
            رفع مصدر دراسي
          </AppText>
          <AppText color="text.secondary" variant="body">
            ارفع كتابك أو محاضرتك أو ملخصك ليعمل برّاق معك مباشرة.
          </AppText>
        </View>

        <SourceUploadBox error={localError} file={file} onPick={pickFile} />

        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <AppTextInput
            label="عنوان المصدر"
            onChangeText={setTitle}
            placeholder="مثال: ملخص الفيزياء - الفصل الأول"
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
            <AppText variant="label" weight="medium">
              المادة اختياريًا
            </AppText>
            {subjectsQuery.isLoading ? (
              <AppText color="text.secondary" variant="bodySmall">
                جاري تحميل المواد...
              </AppText>
            ) : userSubjects.length === 0 ? (
              <AppText color="text.muted" variant="caption">
                لا توجد مواد مختارة. يمكنك رفع المصدر الآن وربط المادة لاحقًا من الباك عند دعم التعديل.
              </AppText>
            ) : (
              <View style={{ gap: spacing.sm }}>
                <AppButton
                  fullWidth
                  onPress={() => setSubjectId(null)}
                  title={subjectId ? "إلغاء ربط المادة" : "بدون مادة"}
                  variant={subjectId ? "ghost" : "secondary"}
                />
                {userSubjects.map((item) => (
                  <AppButton
                    key={item.id}
                    fullWidth
                    onPress={() => setSubjectId(item.subject.id)}
                    title={item.subject.name}
                    variant={subjectId === item.subject.id ? "primary" : "secondary"}
                  />
                ))}
              </View>
            )}
            {selectedSubjectName ? (
              <AppText color="text.secondary" variant="caption">
                المادة المختارة: {selectedSubjectName}
              </AppText>
            ) : null}
          </View>
        </AppCard>

        {uploadMutation.isError ? (
          <AppErrorState
            compact
            description={uploadMutation.error.message}
            title="تعذر رفع المصدر"
          />
        ) : null}

        {uploadedSourceId ? (
          <AppSuccessState
            compact
            description="تم رفع المصدر، ويمكنك الآن معالجته أو استخدامه مع الشخصيات."
            title="تم رفع المصدر"
          />
        ) : null}

        <AppButton
          fullWidth
          loading={uploadMutation.isPending}
          onPress={upload}
          title="رفع المصدر"
        />
      </View>
    </AppShell>
  );
};
