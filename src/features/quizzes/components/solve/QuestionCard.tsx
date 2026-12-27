import { ui , uiFormat } from "../../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppTextInput } from "../../../../components/forms";
import { AppCard, AppIcon, AppText } from "../../../../components/ui";
import { getDirectionalRow } from "../../../../config/rtl";
import { BaraqSelectableCard } from "../../../../design";
import { spacing } from "../../../../theme";
import type { QuizQuestion } from "../../types";
import type { AnswerState } from "../../utils/attemptAnswers";

type Props = {
  question: QuizQuestion;
  answer: AnswerState;
  onChoice: (choiceId: number) => void;
  onText: (value: string) => void;
};

const ChoiceList = ({
  answer,
  onChoice,
  question,
}: Pick<Props, "answer" | "onChoice" | "question">) => (
  <View style={{ gap: spacing.md }}>
    {question.choices.map((choice) => {
      const isSelected = answer.selected_choice === choice.id;

      return (
        <BaraqSelectableCard
          accessibilityLabel={uiFormat("الخيار: {0}", choice.text)}
          key={choice.id}
          onPress={() => onChoice(choice.id)}
          selected={isSelected}
        >
          <AppText
            color={isSelected ? "brand.primary" : "text.primary"}
            variant="body"
            weight={isSelected ? "semiBold" : "regular"}
          >
            {choice.text}
          </AppText>
        </BaraqSelectableCard>
      );
    })}
    {question.question_type === "true_false" && question.choices.length === 0 ? (
      <AppText color="text.muted" variant="caption">{ui("لا توجد خيارات جاهزة لهذا السؤال.")}</AppText>
    ) : null}
  </View>
);

export const QuestionCard = ({ answer, onChoice, onText, question }: Props) => (
  <AppCard style={{ gap: spacing.lg }} variant="elevated">
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
        <AppIcon color="characters.fahes" name="help-circle-outline" size={16} />
        <AppText color="characters.fahes" variant="label" weight="bold">{ui("فاحص")}</AppText>
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="title" weight="bold">
          {question.text}
        </AppText>
      </View>
    </View>

    {question.question_type === "short_answer" ? (
      <AppTextInput
        multiline
        onChangeText={onText}
        placeholder={ui("اكتب إجابتك هنا")}
        value={answer.text_answer}
      />
    ) : (
      <ChoiceList answer={answer} onChoice={onChoice} question={question} />
    )}
  </AppCard>
);
