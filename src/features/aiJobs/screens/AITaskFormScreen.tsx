import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppTextInput } from "../../../components/forms";
import {
  AppButton,
  AppCard,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { AppStackParamList } from "../../../navigation/types";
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
  type AITaskCharacter,
  type DifficultyChoice,
  type QuestionTypeChoice,
  type SourceId,
  type TaskFormValues,
} from "../utils/taskPayload";

type Props = NativeStackScreenProps<AppStackParamList, "AITaskForm">;

const copy: Record<AITaskCharacter, { title: string; intro: string; output: string; action: string }> = {
  fahes: {
    title: "اختبار من ملفاتك",
    intro: "فاحص يبني أسئلة من الملفات التي تختارها فقط.",
    output: "ستجد الاختبار في «اختباراتي» عند اكتماله.",
    action: "أنشئ الاختبار",
  },
  khota: {
    title: "خطة دراسية",
    intro: "خُطى يوزّع مهامك على الأيام حسب وقتك المتاح.",
    output: "ستجد الخطة في «خطّتي» عند اكتمالها.",
    action: "أنشئ الخطة",
  },
  rasheed: {
    title: "نصائح رشيد",
    intro: "رشيد يبني نصائحه من نتائج اختباراتك السابقة.",
    output: "ستجد النصائح في الرئيسية وفي «نصائح رشيد» عند اكتمالها.",
    action: "اطلب النصائح",
  },
};

const questionTypeLabels: { value: QuestionTypeChoice; label: string }[] = [
  { value: "mcq", label: "اختيار من متعدد" },
  { value: "true_false", label: "صح أو خطأ" },
];
const difficultyChoices: { value: DifficultyChoice; label: string }[] = [
  { value: "", label: "أي مستوى" },
  { value: "easy", label: "سهل" },
  { value: "medium", label: "متوسط" },
  { value: "hard", label: "صعب" },
];
const planLengths = [
  { days: 7, label: "أسبوع" },
  { days: 14, label: "أسبوعان" },
  { days: 30, label: "شهر" },
];
const dailyChoices = ["30", "45", "60", "90", "120"];
const sessionChoices = ["25", "45", "60"];

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <View style={{ gap: spacing.sm }}>
    <AppText variant="title" weight="semiBold">
      {title}
    </AppText>
    {hint ? (
      <AppText color="text.secondary" variant="bodySmall">
        {hint}
      </AppText>
    ) : null}
    {children}
  </View>
);

const Chips = ({ children }: { children: React.ReactNode }) => (
  <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>{children}</View>
);

const FieldError = ({ message }: { message?: string }) =>
  message ? (
    <AppText accessibilityRole="alert" color="semantic.error" variant="caption">
      {message}
    </AppText>
  ) : null;

const chipSize = { minHeight: 48, justifyContent: "center" } as const;

export const AITaskFormScreen = ({ navigation, route }: Props) => {
  const { character, sourceId, collectionId } = route.params;
  const { colors } = useAppTheme();
  const text = copy[character];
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
      navigation.replace("AIJobProgress", { jobId: job.public_id, label: text.title });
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
          actionLabel="العودة إلى الرئيسية"
          description="المساعدتان المتاحتان في هذا الإصدار هما خلاصة وخُطى."
          imageSource={assets.empty.noResults}
          onAction={() => navigateToTab(navigation, "Home")}
          title="هذه المساعدة غير متاحة"
        />
      </AppShell>
    );
  }

  if (subjectsQuery.isLoading || sourcesQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ التحضير..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (subjectsQuery.isError || sourcesQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={(subjectsQuery.error ?? sourcesQuery.error)?.message ?? "تعذر التحميل."}
          imageSource={assets.empty.apiError}
          onAction={() => {
            void subjectsQuery.refetch();
            void sourcesQuery.refetch();
          }}
          title="تعذر تحميل البيانات"
        />
      </AppShell>
    );
  }

  const noSourcesAtAll = character === "fahes" && !lockedFolder && sources.length === 0;
  if (noSourcesAtAll) {
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <AppEmptyState
          actionLabel="ارفع ملفًا"
          description="فاحص يحتاج ملفًا جاهزًا ليبني منه الأسئلة. ارفع ملفًا، وبعد معالجته يمكنك إنشاء الاختبار."
          imageSource={assets.empty.noResults}
          onAction={() => navigation.navigate("SourceUpload")}
          title="لا توجد ملفات جاهزة"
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
          <Section
            hint={
              lockedFolder
                ? "سنستخدم كل ملفات هذا المجلد."
                : character === "fahes"
                  ? "اختر ملفًا أو أكثر. الأسئلة تُبنى منها فقط."
                  : "اختياري. بدون ملفات نبني الخطة على مادتك فقط."
            }
            title="الملفات"
          >
            {lockedFolder ? (
              <AppCard variant="muted">
                <AppText weight="semiBold">{folderQuery.data?.name ?? "المجلد المختار"}</AppText>
              </AppCard>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {sources.length === 0 ? (
                  <AppText color="text.secondary" variant="bodySmall">
                    لا توجد ملفات جاهزة بعد.
                  </AppText>
                ) : null}
                {sources.map((item) => {
                  const checked = selected.some((id) => String(id) === String(item.id));
                  return (
                    <Pressable
                      key={String(item.id)}
                      accessibilityLabel={item.title}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                      onPress={() => toggleSource(item.id)}
                      style={{
                        minHeight: 48,
                        flexDirection: getDirectionalRow(),
                        alignItems: "center",
                        gap: spacing.md,
                        paddingVertical: spacing.sm,
                        paddingHorizontal: spacing.md,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: checked ? colors.brand.primary : colors.surface.border,
                        backgroundColor: checked ? colors.surface.muted : colors.surface.card,
                      }}
                    >
                      <AppIcon
                        color={checked ? "brand.primary" : "text.secondary"}
                        name={checked ? "checkbox" : "square-outline"}
                        size={22}
                      />
                      <View style={{ flex: 1 }}>
                        <AppText weight="medium">{item.title}</AppText>
                        {item.subject_name ? (
                          <AppText color="text.secondary" variant="caption">
                            {item.subject_name}
                          </AppText>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
            <FieldError message={shownErrors.scope} />
          </Section>
        ) : null}

        {needsSubject ? (
          <Section title="المادة">
            {userSubjects.length === 0 ? (
              <AppButton
                onPress={() => navigation.navigate("SubjectsSelection")}
                title="اختر موادك أولًا"
                variant="secondary"
              />
            ) : (
              <Chips>
                {userSubjects.map((item) => (
                  <AppChip
                    key={item.subject.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: subjectId === item.subject.id }}
                    label={item.subject.name}
                    onPress={() => setSubjectId(item.subject.id)}
                    selected={subjectId === item.subject.id}
                    style={chipSize}
                  />
                ))}
              </Chips>
            )}
            <FieldError message={shownErrors.subject} />
          </Section>
        ) : null}

        {character === "fahes" ? (
          <>
            <Section title="عدد الأسئلة">
              <AppTextInput
                error={shownErrors.questionCount}
                helperText={`بين ${TASK_LIMITS.questionCount.min} و${TASK_LIMITS.questionCount.max}`}
                keyboardType="number-pad"
                maxLength={2}
                onChangeText={(next) => patch({ questionCount: next })}
                value={values.questionCount}
              />
            </Section>
            <Section title="نوع الأسئلة">
              <Chips>
                {questionTypeLabels.map((item) => {
                  const on = values.questionTypes.includes(item.value);
                  return (
                    <AppChip
                      key={item.value}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      label={item.label}
                      onPress={() => toggleQuestionType(item.value)}
                      selected={on}
                      style={chipSize}
                    />
                  );
                })}
              </Chips>
              <FieldError message={shownErrors.questionTypes} />
            </Section>
            <Section title="مستوى الصعوبة">
              <Chips>
                {difficultyChoices.map((item) => (
                  <AppChip
                    key={item.value || "any"}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: values.difficulty === item.value }}
                    label={item.label}
                    onPress={() => patch({ difficulty: item.value })}
                    selected={values.difficulty === item.value}
                    style={chipSize}
                  />
                ))}
              </Chips>
            </Section>
            <AppTextInput
              error={shownErrors.topic}
              helperText="اختياري. مثال: الفصل الثالث فقط"
              label="موضوع محدد"
              maxLength={TASK_LIMITS.topic}
              onChangeText={(next) => patch({ topic: next })}
              value={values.topic}
            />
          </>
        ) : null}

        {character === "khota" ? (
          <>
            <Section title="مدة الخطة">
              <Chips>
                {planLengths.map((item) => (
                  <AppChip
                    key={item.days}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: values.planDays === item.days }}
                    label={item.label}
                    onPress={() => patch({ planDays: item.days })}
                    selected={values.planDays === item.days}
                    style={chipSize}
                  />
                ))}
              </Chips>
            </Section>
            <Section title="وقتك اليومي (دقيقة)">
              <Chips>
                {dailyChoices.map((minutes) => (
                  <AppChip
                    key={minutes}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: values.dailyMinutes === minutes }}
                    label={minutes}
                    onPress={() => patch({ dailyMinutes: minutes })}
                    selected={values.dailyMinutes === minutes}
                    style={chipSize}
                  />
                ))}
              </Chips>
              <FieldError message={shownErrors.dailyMinutes} />
            </Section>
            <Section title="مدة الجلسة الواحدة (دقيقة)">
              <Chips>
                {sessionChoices.map((minutes) => (
                  <AppChip
                    key={minutes}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: values.sessionMinutes === minutes }}
                    label={minutes}
                    onPress={() => patch({ sessionMinutes: minutes })}
                    selected={values.sessionMinutes === minutes}
                    style={chipSize}
                  />
                ))}
              </Chips>
              <FieldError message={shownErrors.sessionMinutes} />
            </Section>
          </>
        ) : null}

        {character === "rasheed" ? (
          <AppTextInput
            error={shownErrors.learnerGoal}
            helperText="اختياري. مثال: أريد رفع درجتي في الفيزياء"
            label="هدفك"
            maxLength={TASK_LIMITS.learnerGoal}
            multiline
            onChangeText={(next) => patch({ learnerGoal: next })}
            value={values.learnerGoal}
          />
        ) : (
          <AppTextInput
            error={shownErrors.instructions}
            helperText="اختياري. أي طلب إضافي لا يغيّر ما اخترته أعلاه"
            label="تعليمات إضافية"
            maxLength={TASK_LIMITS.instructions}
            multiline
            onChangeText={(next) => patch({ instructions: next })}
            value={values.instructions}
          />
        )}

        {serverError ? (
          <View accessibilityRole="alert">
            <AppCard style={{ gap: spacing.xs }} variant="muted">
              <AppText color="semantic.error" weight="semiBold">
                تعذر إرسال الطلب
              </AppText>
              <AppText color="text.secondary" variant="bodySmall">
                {serverError}
              </AppText>
            </AppCard>
          </View>
        ) : null}

        <AppButton fullWidth loading={busy} onPress={() => void submit()} title={text.action} />

        {character === "fahes" ? (
          <AppButton fullWidth onPress={() => navigation.navigate("QuizCreate")} title="أو أنشئ اختبارًا يدويًا" variant="ghost" />
        ) : null}
        {character === "khota" ? (
          <AppButton fullWidth onPress={() => navigation.navigate("StudyPlanCreate")} title="أو أنشئ خطة يدويًا" variant="ghost" />
        ) : null}
      </View>
    </AppShell>
  );
};
