import { ui , uiFormat } from "../../../config/language";
import React, { useState } from "react";
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";

import { AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppChip, AppIcon, AppIconButton, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { useAIJobFeedbackQuery, useSubmitAIJobFeedbackMutation } from "../api/aiJobsQueries";
import type { AIFeedbackReason } from "../types";
import {
  MAX_RATING_COMMENT,
  MAX_RATING_REASONS,
  RATING_LABELS,
  RATING_VALUES,
  buildFeedbackPayload,
  editorStateFromFeedback,
  isLowRating,
  ratingCommentLabel,
  ratingTitle,
  reasonsFor,
  toggleReason,
  type RatingKind,
  type RatingValue,
} from "../utils/rating";

/** Comfortable touch target for each star (>= 48dp, above the 44dp platform minimum). */
const STAR_HIT = 48;

export type AIJobFeedbackProps = {
  /** public_id of the completed AI job whose result is being rated. */
  publicId: string;
  /** Drives the wording and the reason chips; defaults to a neutral result. */
  kind?: RatingKind;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * One rating card for a finished result: 1-5 stars, then (for ratings of 1-3)
 * optional "what can be better?" reasons and an optional note. Tapping send
 * stores the rating through POST /ai/jobs/{id}/feedback/ (upsert, one per job
 * and student). The card reads the caller's existing rating with GET so a
 * reopened result shows what they chose and lets them edit it.
 */
export const AIJobFeedback = ({ publicId, kind = "generic", onDismiss, style }: AIJobFeedbackProps) => {
  const savedQuery = useAIJobFeedbackQuery(publicId);
  const mutation = useSubmitAIJobFeedbackMutation();
  const [hidden, setHidden] = useState(false);
  const [editing, setEditing] = useState(false);
  const [started, setStarted] = useState(false);
  const [rating, setRating] = useState<RatingValue | 0>(0);
  const [reasons, setReasons] = useState<AIFeedbackReason[]>([]);
  const [comment, setComment] = useState("");

  const saved = savedQuery.data ?? null;
  if (hidden) return null;

  const dismiss = () => {
    setHidden(true);
    onDismiss?.();
  };

  // The student already rated this result: show their stars and offer to change them.
  if (saved && !editing && !started) {
    const shown = editorStateFromFeedback(kind, saved);
    const label = shown.rating ? RATING_LABELS[shown.rating] : "";
    return (
      <AppCard style={[styles.card, style]} variant="muted">
        <View style={[styles.row, { flexDirection: getDirectionalRow() }]}>
          <AppIcon color="semantic.success" name="checkmark-circle" size={20} />
          <AppText style={{ flex: 1 }} weight="semiBold">{ui("شكرًا لتقييمك")}</AppText>
          {!hidden ? (
            <AppIconButton
              icon={<AppIcon name="close" size={18} />}
              label={ui("إخفاء التقييم")}
              onPress={dismiss}
              size="sm"
              variant="ghost"
            />
          ) : null}
        </View>
        <View
          accessible
          accessibilityLabel={uiFormat("تقييمك: {0} من 5، {1}", shown.rating, label)}
          style={[styles.savedRow, { flexDirection: getDirectionalRow() }]}
        >
          {RATING_VALUES.map((value) => (
            <AppIcon
              color={value <= shown.rating ? "brand.gold" : "text.muted"}
              key={value}
              name={value <= shown.rating ? "star" : "star-outline"}
              size={20}
            />
          ))}
          <AppText color="text.secondary" variant="bodySmall">
            {uiFormat("{0} من 5 · {1}", shown.rating, label)}
          </AppText>
        </View>
        <AppButton
          onPress={() => {
            const next = editorStateFromFeedback(kind, saved);
            setRating(next.rating);
            setReasons(next.reasons);
            setComment(next.comment);
            setStarted(true);
            setEditing(true);
          }}
          size="sm"
          title={ui("تعديل التقييم")}
          variant="ghost"
        />
      </AppCard>
    );
  }

  const pending = mutation.isPending;
  const choose = (value: RatingValue) => {
    if (pending) return;
    setStarted(true);
    setRating(value);
    // A positive rating never carries "what can be better" reasons.
    if (!isLowRating(value)) setReasons([]);
  };
  const submit = () => {
    if (!rating || pending) return;
    setStarted(true);
    mutation.mutate(
      { publicId, payload: buildFeedbackPayload(rating, kind, reasons, comment) },
      {
        onSuccess: () => {
          setEditing(false);
          setStarted(false);
          mutation.reset();
        },
      },
    );
  };

  return (
    <AppCard style={[styles.card, style]} variant="muted">
      <View style={[styles.row, { flexDirection: getDirectionalRow() }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="title" weight="bold">
            {ratingTitle(kind)}
          </AppText>
          <AppText color="text.secondary" variant="caption">{ui("تقييمك يساعدنا على تحسين جودة النتائج.")}</AppText>
        </View>
        <AppIconButton
          icon={<AppIcon name="close" size={18} />}
          label={ui("إخفاء طلب التقييم")}
          onPress={dismiss}
          size="sm"
          variant="ghost"
        />
      </View>

      <View style={[styles.row, { flexDirection: getDirectionalRow() }]}>
        <View style={{ flexDirection: getDirectionalRow() }}>
          {RATING_VALUES.map((value) => {
            const filled = rating >= value;
            const selected = rating === value;
            return (
              <Pressable
                accessibilityLabel={uiFormat("{0}، {1} من 5", RATING_LABELS[value], value)}
                accessibilityRole="button"
                accessibilityState={{ disabled: pending, selected }}
                disabled={pending}
                key={value}
                onPress={() => choose(value)}
                style={{
                  alignItems: "center",
                  height: STAR_HIT,
                  justifyContent: "center",
                  opacity: pending ? 0.6 : 1,
                  width: STAR_HIT,
                }}
              >
                <AppIcon
                  color={filled ? "brand.gold" : "text.muted"}
                  name={filled ? "star" : "star-outline"}
                  size={32}
                />
              </Pressable>
            );
          })}
        </View>
        <AppText
          accessibilityLiveRegion="polite"
          color={rating ? "text.primary" : "text.muted"}
          style={{ flex: 1 }}
          variant="bodySmall"
          weight="semiBold"
        >
          {rating ? RATING_LABELS[rating] : ui("اضغط على النجوم للتقييم")}
        </AppText>
      </View>

      {rating && isLowRating(rating) ? (
        <View style={{ gap: spacing.sm }}>
          <AppText color="text.secondary" variant="bodySmall">
            {uiFormat("ما الذي يمكن تحسينه؟ (اختياري، حتى {0} أسباب)", MAX_RATING_REASONS)}
          </AppText>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            {reasonsFor(kind).map((reason) => {
              const selected = reasons.includes(reason.code);
              return (
                <AppChip
                  accessibilityState={{ disabled: pending, selected }}
                  disabled={pending}
                  key={reason.code}
                  label={reason.label}
                  onPress={() => {
                    if (pending) return;
                    setStarted(true);
                    setReasons((previous) => toggleReason(previous, reason.code));
                  }}
                  selected={selected}
                />
              );
            })}
          </View>
        </View>
      ) : null}

      {rating ? (
        <AppTextInput
          disabled={pending}
          label={ratingCommentLabel(rating)}
          maxLength={MAX_RATING_COMMENT}
          multiline
          onChangeText={(text) => {
            setStarted(true);
            setComment(text);
          }}
          placeholder={isLowRating(rating) ? ui("ما الذي كان يمكن أن يكون أفضل؟") : ui("أخبرنا بما أعجبك (اختياري)")}
          value={comment}
        />
      ) : null}

      {mutation.isError ? (
        <AppText accessibilityRole="alert" color="semantic.error" variant="caption">
          {mutation.error?.message || ui("تعذّر إرسال تقييمك. حاول مرة أخرى.")}
        </AppText>
      ) : null}

      <AppButton
        disabled={!rating || pending}
        fullWidth
        loading={pending}
        onPress={submit}
        title={rating ? ui("إرسال التقييم") : ui("اختر عدد النجوم")}
      />
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { alignItems: "center", gap: spacing.sm },
  savedRow: { alignItems: "center", flexWrap: "wrap", gap: spacing.xs },
});
