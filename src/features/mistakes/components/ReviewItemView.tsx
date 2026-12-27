import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { ReviewQueueItem } from "../types";
import { CATEGORY_LABELS, flashcardSides } from "../utils/reviewSchedule";

const Section = ({ label, text, tone }: { label: string; text: string; tone?: "success" | "error" }) =>
  text ? (
    <View style={{ gap: spacing.xs }}>
      <AppText color={tone === "success" ? "semantic.success" : tone === "error" ? "semantic.error" : "text.muted"} variant="caption" weight="semiBold">
        {label}
      </AppText>
      <AppText variant="body">{text}</AppText>
    </View>
  ) : null;

/** The card being reviewed: the prompt, and (once revealed) the answer and explanation. */
export const ReviewItemView = ({ item, revealed }: { item: ReviewQueueItem; revealed: boolean }) => {
  if (item.kind === "flashcard") {
    const { front, back } = flashcardSides(item.flashcard.card);
    return (
      <AppCard style={{ gap: spacing.lg }} variant="elevated">
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", flexWrap: "wrap", gap: spacing.sm }}>
          <AppBadge label={ui("بطاقة")} tone="purple" />
          {item.flashcard.summary_title ? <AppBadge label={item.flashcard.summary_title} tone="neutral" /> : null}
        </View>
        <AppText variant="h3" weight="bold">
          {front || ui("بطاقة بلا نص")}
        </AppText>
        {revealed ? <Section label={ui("الإجابة")} text={back} tone="success" /> : null}
      </AppCard>
    );
  }
  const { mistake } = item;
  return (
    <AppCard style={{ gap: spacing.lg }} variant="elevated">
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", flexWrap: "wrap", gap: spacing.sm }}>
        <AppBadge label={ui("خطأ سابق")} tone="red" />
        {mistake.subject_name ? <AppBadge label={mistake.subject_name} tone="blue" /> : null}
        <AppBadge label={CATEGORY_LABELS[mistake.category]} tone="purple" />
      </View>
      {mistake.topic ? (
        <AppText color="text.secondary" variant="caption">
          {mistake.topic}
        </AppText>
      ) : null}
      <AppText variant="h3" weight="bold">
        {mistake.question_text}
      </AppText>
      {revealed ? (
        <View style={{ gap: spacing.md }}>
          <Section label={ui("إجابتك السابقة")} text={mistake.student_answer_text} tone="error" />
          <Section label={ui("الإجابة الصحيحة")} text={mistake.correct_answer_text} tone="success" />
          <Section label={ui("الشرح")} text={mistake.explanation} />
          {!mistake.correct_answer_text && !mistake.explanation ? (
            <AppText color="text.muted" variant="bodySmall">{ui("لم تُحفظ إجابة لهذا السؤال. قيّم تذكّرك له بنفسك.")}</AppText>
          ) : null}
        </View>
      ) : null}
    </AppCard>
  );
};
