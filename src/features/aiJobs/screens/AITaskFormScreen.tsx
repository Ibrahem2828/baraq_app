import { ui } from "../../../config/language";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppTextInput } from "../../../components/forms";
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
import { navigateTo, replaceTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { useEnsureProjectMutation } from "../../projects/api/projectsQueries";
import { useSourceCollectionQuery } from "../../sources/api/sourceCollectionsQueries";
import { useStudentSourcesQuery } from "../../sources/api/sourcesQueries";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateAIJobMutation } from "../api/aiJobsQueries";
import {
  buildTaskPayload,
  defaultTaskFormValues,
  hasScope,
  TASK_LIMITS,
  validateTask,
  type QuestionTypeChoice,
  type SourceId,
  type TaskFormValues,
} from "../utils/taskPayload";
import {
  FahesFields,
  KhotaFields,
  SourcePicker,
  SubjectPicker,
  taskCopy,
} from "../components/task";

type Props = NativeStackScreenProps<AppStackParamList, "AITaskForm">;

export const AITaskFormScreen = ({ navigation, route }: Props) => {
  const { character, sourceId, collectionId } = route.params;
  const text = taskCopy[character];
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const sourcesQuery = useStudentSourcesQuery({ page_size: 100, ordering: "-created_at" });
  const folderQuery = useSourceCollectionQuery(collectionId);
  const createMutation = useCreateAIJobMutation();
  const ensureProject = useEnsureProjectMutation();
  const submitting = useRef(false);

  const [values, setValues] = useState<TaskFormValues>(defaultTaskFormValues);
  const [selected, setSelected] = useState<SourceId[]>(sourceId !== undefined ? [sourceId] : []);
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    navigation.setOptions({ title: text.title });
  }, [navigation, text.title]);

  // The backend accepts "uploaded" (every non-text file stays there once stored) and "ready"; only files still
  // being processed or that failed are refused, so those are the ones left out.
  const sources = useMemo(
    () => (sourcesQuery.data?.results ?? []).filter((item) => item.status === "ready" || item.status === "uploaded"),
    [sourcesQuery.data?.results],
  );
  const userSubjects = useMemo(() => subjectsQuery.data?.results ?? [], [subjectsQuery.data?.results]);
  const lockedFolder = collectionId !== undefined;

  // A source or folder usually knows its subject; start from it so the student does not retype it.
  useEffect(() => {
    if (subjectId !== null) return;
    const fromFolder = folderQuery.data?.subject;
    const fromSource = sources.find((item) => String(item.id) === String(selected[0]))?.subject;
    const inherited = fromFolder ?? fromSource;
    if (inherited !== undefined && inherited !== null && Number.isFinite(Number(inherited))) {
      setSubjectId(Number(inherited));
    }
  }, [folderQuery.data?.subject, selected, sources, subjectId]);

  const scope = useMemo(
    () => ({
      collectionId: lockedFolder ? collectionId : null,
      sourceIds: lockedFolder ? [] : selected,
      subjectId,
    }),
    [collectionId, lockedFolder, selected, subjectId],
  );
  const errors = useMemo(() => validateTask(character, values, scope), [character, scope, values]);
  const shownErrors = submitted ? errors : {};

  const patch = (change: Partial<TaskFormValues>) => setValues((current) => ({ ...current, ...change }));
  const toggleSource = (id: SourceId) =>
    setSelected((current) =>
      current.some((item) => String(item) === String(id))
        ? current.filter((item) => String(item) !== String(id))
        : [...current, id],
    );
  const toggleQuestionType = (type: QuestionTypeChoice) =>
    patch({
      questionTypes: values.questionTypes.includes(type)
        ? values.questionTypes.filter((item) => item !== type)
        : [...values.questionTypes, type],
    });

  const submit = async () => {
    if (submitting.current) return;
    setSubmitted(true);
    setServerError(null);
    if (Object.keys(errors).length > 0) return;

    submitting.current = true;
    try {
      let projectPublicId: string | null = null;
      if (!hasScope(scope)) {
        const subjectName = userSubjects.find((item) => item.subject.id === subjectId)?.subject.name;
        const { project } = await ensureProject.mutateAsync({ id: subjectId, name: subjectName });
        projectPublicId = project.public_id;
      }
      const job = await createMutation.mutateAsync(buildTaskPayload(character, values, { ...scope, projectPublicId }));
      replaceTo(navigation, "AIJobProgress", { jobId: job.public_id, label: text.title });
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "تعذر إنشاء الطلب. حاول مرة أخرى.");
    } finally {
      submitting.current = false;
    }
  };

  const busy = ensureProject.isPending || createMutation.isPending;
  const needsSubject = character !== "fahes";

  if (!isCharacterAvailable(character)) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <AppEmptyState
          actionLabel={ui("العودة إلى الرئيسية")}
          description={ui("المساعدتان المتاحتان في هذا الإصدار هما خلاصة وخُطى.")}
          imageSource={assets.empty.noResults}
          onAction={() => navigateToTab(navigation, "Home")}
          title={ui("هذه المساعدة غير متاحة")}
        />
      </AppShell>
    );
  }

  if (subjectsQuery.isLoading || sourcesQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label={ui("جارٍ التحضير...")} size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (subjectsQuery.isError || sourcesQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={(subjectsQuery.error ?? sourcesQuery.error)?.message ?? ui("تعذر التحميل.")}
          imageSource={assets.empty.apiError}
          onAction={() => {
            void subjectsQuery.refetch();
            void sourcesQuery.refetch();
          }}
          title={ui("تعذر تحميل البيانات")}
        />
      </AppShell>
    );
  }

  const noSourcesAtAll = character === "fahes" && !lockedFolder && sources.length === 0;
  if (noSourcesAtAll) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <AppEmptyState
          actionLabel={ui("ارفع ملفًا")}
          description={ui("فاحص يحتاج ملفًا جاهزًا ليبني منه الأسئلة. ارفع ملفًا، وبعد معالجته يمكنك إنشاء الاختبار.")}
          imageSource={assets.empty.noResults}
          onAction={() => navigateTo(navigation, "SourceUpload")}
          title={ui("لا توجد ملفات جاهزة")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <AppCard style={{ gap: spacing.xs }} variant="muted">
          <AppText variant="body">{text.intro}</AppText>
          <AppText color="text.secondary" variant="bodySmall">
            {text.output}
          </AppText>
        </AppCard>

        {character !== "rasheed" ? (
          <SourcePicker
            error={shownErrors.scope}
            hint={
              lockedFolder
                ? ui("سنستخدم كل ملفات هذا المجلد.")
                : character === "fahes"
                  ? ui("اختر ملفًا أو أكثر. الأسئلة تُبنى منها فقط.")
                  : ui("اختياري. بدون ملفات نبني الخطة على مادتك فقط.")
            }
            locked={lockedFolder}
            lockedFolderName={folderQuery.data?.name}
            onToggle={toggleSource}
            selected={selected}
            sources={sources}
          />
        ) : null}

        {needsSubject ? (
          <SubjectPicker
            error={shownErrors.subject}
            onChange={setSubjectId}
            onPickSubjects={() => navigateTo(navigation, "SubjectsSelection")}
            subjects={userSubjects}
            value={subjectId}
          />
        ) : null}

        {character === "fahes" ? (
          <FahesFields
            errors={shownErrors}
            onPatch={patch}
            onToggleQuestionType={toggleQuestionType}
            values={values}
          />
        ) : null}

        {character === "khota" ? (
          <KhotaFields errors={shownErrors} onPatch={patch} values={values} />
        ) : null}

        {character === "rasheed" ? (
          <AppTextInput
            error={shownErrors.learnerGoal}
            helperText={ui("اختياري. مثال: أريد رفع درجتي في الفيزياء")}
            label={ui("هدفك")}
            maxLength={TASK_LIMITS.learnerGoal}
            multiline
            onChangeText={(next) => patch({ learnerGoal: next })}
            value={values.learnerGoal}
          />
        ) : (
          <AppTextInput
            error={shownErrors.instructions}
            helperText={ui("اختياري. أي طلب إضافي لا يغيّر ما اخترته أعلاه")}
            label={ui("تعليمات إضافية")}
            maxLength={TASK_LIMITS.instructions}
            multiline
            onChangeText={(next) => patch({ instructions: next })}
            value={values.instructions}
          />
        )}

        {serverError ? (
          <View accessibilityRole="alert">
            <AppCard style={{ gap: spacing.xs }} variant="muted">
              <AppText color="semantic.error" weight="semiBold">{ui("تعذر إرسال الطلب")}</AppText>
              <AppText color="text.secondary" variant="bodySmall">
                {serverError}
              </AppText>
            </AppCard>
          </View>
        ) : null}

        <AppButton fullWidth loading={busy} onPress={() => void submit()} title={text.action} />

        {character === "fahes" ? (
          <AppButton fullWidth onPress={() => navigateTo(navigation, "QuizCreate")} title={ui("أو أنشئ اختبارًا يدويًا")} variant="ghost" />
        ) : null}
        {character === "khota" ? (
          <AppButton fullWidth onPress={() => navigateTo(navigation, "StudyPlanCreate")} title={ui("أو أنشئ خطة يدويًا")} variant="ghost" />
        ) : null}
      </View>
    </AppShell>
  );
};
