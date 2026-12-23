import React, { useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppTextInput, ChipChoiceField } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { authFeedback } from "../../auth/authFeedback";
import { useUserSubjectsQuery } from "../../subjects/api/subjectsQueries";
import { useCreateMistakeMutation } from "../api/mistakesQueries";
import type { MistakeCategory } from "../types";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "../utils/reviewSchedule";

type Props = NativeStackScreenProps<AppStackParamList, "MistakeCreate">;

export const MistakeCreateScreen = ({ navigation }: Props) => {
  const subjectsQuery = useUserSubjectsQuery({ page_size: 100 });
  const createMutation = useCreateMistakeMutation();
  const [question, setQuestion] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState<MistakeCategory>("not_understood");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const subjects = subjectsQuery.data?.results ?? [];

  const submit = async () => {
    if (createMutation.isPending) return;
    const text = question.trim();
    if (!text) return setFormError("اكتب نص السؤال.");
    setFormError(null);
    try {
      await createMutation.mutateAsync({
        question_text: text,
        category,
        ...(studentAnswer.trim() ? { student_answer_text: studentAnswer.trim() } : {}),
        ...(correctAnswer.trim() ? { correct_answer_text: correctAnswer.trim() } : {}),
        ...(explanation.trim() ? { explanation: explanation.trim() } : {}),
        ...(topic.trim() ? { topic: topic.trim() } : {}),
        ...(subjectId ? { subject: subjectId } : {}),
      });
      navigation.goBack();
    } catch {
      // The mutation error is rendered below the form.
    }
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <BaraqSectionHeader
          description="أضف سؤالًا أخطأت فيه في امتحان ورقي أو تدريب خارج التطبيق لتراجعه لاحقًا."
          title="إضافة خطأ إلى دفتر أخطائي"
        />
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppTextInput
            label="السؤال"
            multiline
            onChangeText={setQuestion}
            placeholder="انسخ نص السؤال أو لخّصه"
            required
            value={question}
          />
          <AppTextInput
            label="إجابتك (اختياري)"
            multiline
            onChangeText={setStudentAnswer}
            value={studentAnswer}
          />
          <AppTextInput
            label="الإجابة الصحيحة (اختياري)"
            multiline
            onChangeText={setCorrectAnswer}
            value={correctAnswer}
          />
          <AppTextInput
            label="الشرح أو ملاحظتك (اختياري)"
            multiline
            onChangeText={setExplanation}
            value={explanation}
          />
          <AppTextInput label="الموضوع (اختياري)" onChangeText={setTopic} value={topic} />
          <ChipChoiceField
            isSelected={(value) => category === value}
            label="سبب الخطأ"
            onPress={(value) => setCategory(value)}
            options={CATEGORY_ORDER.map((value) => ({ label: CATEGORY_LABELS[value], value }))}
          />
          {subjects.length > 0 ? (
            <ChipChoiceField
              isSelected={(value) => String(subjectId) === value}
              label="المادة (اختياري)"
              onPress={(value) => setSubjectId((current) => (String(current) === value ? null : Number(value)))}
              options={subjects.map((item) => ({ label: item.subject.name, value: String(item.subject.id) }))}
            />
          ) : null}
          {formError ? (
            <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" variant="bodySmall">
              {formError}
            </AppText>
          ) : null}
          {createMutation.error ? (
            <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" variant="bodySmall">
              {authFeedback(createMutation.error, "تعذّر حفظ السؤال. حاول مجددًا.")}
            </AppText>
          ) : null}
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={18} />}
            loading={createMutation.isPending}
            onPress={() => void submit()}
            testID="mistake-submit"
            title="حفظ في دفتر أخطائي"
          />
        </AppCard>
      </View>
    </AppShell>
  );
};
