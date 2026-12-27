import { ui } from "../../../config/language";
import React, { useState } from "react";
import { View } from "react-native";

import { AppBadge, AppButton, AppCard, AppIcon, AppProgressBar, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { MistakeEntry } from "../types";
import { boxLabel, boxProgressPercent, CATEGORY_LABELS, nextReviewLabel } from "../utils/reviewSchedule";

type Props = { entry: MistakeEntry; onDelete: (entry: MistakeEntry) => void; now?: Date };

const AnswerLine = ({ label, text, tone }: { label: string; text: string; tone?: "success" | "error" }) =>
  text ? (
    <View style={{ gap: spacing.xs }}>
      <AppText color={tone === "success" ? "semantic.success" : tone === "error" ? "semantic.error" : "text.muted"} variant="caption" weight="semiBold">
        {label}
      </AppText>
      <AppText variant="bodySmall">{text}</AppText>
    </View>
  ) : null;

/** One notebook entry: question, subject/category, next review and ladder progress; tap to reveal the answer. */
export const MistakeCard = ({ entry, now, onDelete }: Props) => {
  const [open, setOpen] = useState(false);
  const mastered = entry.status === "mastered";
  const hasDetails = Boolean(entry.student_answer_text || entry.correct_answer_text || entry.explanation);

  return (
    <AppCard
      onPress={() => setOpen((value) => !value)}
      style={{ gap: spacing.md }}
      variant="elevated"
    >
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", flexWrap: "wrap", gap: spacing.sm }}>
        {entry.subject_name ? <AppBadge label={entry.subject_name} tone="blue" /> : null}
        <AppBadge label={CATEGORY_LABELS[entry.category]} tone="purple" />
        {mastered ? <AppBadge icon={<AppIcon color="semantic.success" name="checkmark-circle" size={12} />} label={ui("متقنة")} tone="success" /> : null}
      </View>
      {entry.topic ? (
        <AppText color="text.secondary" variant="caption">
          {entry.topic}
        </AppText>
      ) : null}
      <AppText numberOfLines={open ? undefined : 3} variant="title" weight="semiBold">
        {entry.question_text}
      </AppText>

      {open ? (
        <View style={{ gap: spacing.md }}>
          <AnswerLine label={ui("إجابتك")} text={entry.student_answer_text} tone="error" />
          <AnswerLine label={ui("الإجابة الصحيحة")} text={entry.correct_answer_text} tone="success" />
          <AnswerLine label={ui("الشرح")} text={entry.explanation} />
          {!hasDetails ? (
            <AppText color="text.muted" variant="bodySmall">{ui("لا توجد إجابة أو شرح محفوظان لهذا السؤال.")}</AppText>
          ) : null}
        </View>
      ) : null}

      <View style={{ gap: spacing.xs }}>
        <View style={{ flexDirection: getDirectionalRow(), justifyContent: "space-between", gap: spacing.sm }}>
          <AppText color="text.secondary" variant="caption">
            {boxLabel(entry.box, entry.status)}
          </AppText>
          <AppText color={mastered ? "semantic.success" : "text.secondary"} variant="caption" weight="semiBold">
            {nextReviewLabel(entry.next_review_at, entry.status, now)}
          </AppText>
        </View>
        <AppProgressBar height={6} progress={boxProgressPercent(entry.box, entry.status) / 100} tone={mastered ? "green" : "blue"} />
      </View>

      <View style={{ flexDirection: getDirectionalRow(), justifyContent: "space-between", alignItems: "center" }}>
        <AppText color="text.muted" variant="caption">
          {open ? ui("اضغط لإخفاء التفاصيل") : ui("اضغط لعرض الإجابة")}
        </AppText>
        <AppButton
          accessibilityLabel={ui("حذف من دفتر الأخطاء")}
          leftIcon={<AppIcon color="semantic.error" name="trash-outline" size={16} />}
          onPress={() => onDelete(entry)}
          size="sm"
          testID={`mistake-delete-${entry.id}`}
          title={ui("حذف")}
          variant="ghost"
        />
      </View>
    </AppCard>
  );
};
