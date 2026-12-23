import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useQueryClient } from "@tanstack/react-query";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppIcon, AppProgressBar, AppSkeleton, AppSuccessState, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { navigateToTab } from "../../../navigation/navigateToTab";
import { spacing } from "../../../theme";
import { authFeedback } from "../../auth/authFeedback";
import {
  mistakesQueryKeys,
  useReviewFlashcardMutation,
  useReviewMistakeMutation,
  useReviewQueueQuery,
} from "../api/mistakesQueries";
import { ReviewItemView } from "../components/ReviewItemView";
import type { ReviewQueueItem, ReviewResult } from "../types";
import { queueItemKey, RESULT_LABELS } from "../utils/reviewSchedule";

type Props = NativeStackScreenProps<AppStackParamList, "ReviewToday">;

const RESULT_ORDER: { result: ReviewResult; variant: "danger" | "secondary" | "primary" | "outline" }[] = [
  { result: "again", variant: "danger" },
  { result: "hard", variant: "secondary" },
  { result: "good", variant: "primary" },
  { result: "easy", variant: "outline" },
];

const itemsPhrase = (n: number) => (n === 1 ? "عنصرًا واحدًا" : n === 2 ? "عنصرين" : n <= 10 ? `${n} عناصر` : `${n} عنصرًا`);

export const ReviewTodayScreen = ({ navigation }: Props) => {
  const queryClient = useQueryClient();
  const query = useReviewQueueQuery({ refetchOnMount: "always" });
  const reviewMistake = useReviewMistakeMutation();
  const reviewFlashcard = useReviewFlashcardMutation();
  // The session walks a snapshot taken once, so reviewing a card never reshuffles the cards still ahead.
  const [items, setItems] = useState<ReviewQueueItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const busy = reviewMistake.isPending || reviewFlashcard.isPending;
  const submitting = useRef(false);

  useEffect(() => {
    if (items === null && query.isSuccess && !query.isFetching) setItems(query.data);
  }, [items, query.data, query.isFetching, query.isSuccess]);

  // The home badge and the notebook must reflect what was reviewed in this session.
  useEffect(
    () => () => {
      void queryClient.invalidateQueries({ queryKey: mistakesQueryKeys.all });
    },
    [queryClient],
  );

  const current = items?.[index];
  const total = items?.length ?? 0;

  const advance = (wasSkipped: boolean) => {
    if (wasSkipped) setSkipped((value) => value + 1);
    else setReviewed((value) => value + 1);
    setIndex((value) => value + 1);
    setRevealed(false);
    setError(null);
  };

  const submit = async (result: ReviewResult) => {
    if (!current || submitting.current) return;
    submitting.current = true;
    setError(null);
    try {
      if (current.kind === "mistake") {
        await reviewMistake.mutateAsync({ id: current.mistake.id, result });
      } else {
        await reviewFlashcard.mutateAsync({
          summary: current.flashcard.summary,
          flashcard_index: current.flashcard.flashcard_index,
          result,
        });
      }
      advance(false);
    } catch (caught) {
      const failure = caught as { code?: string; status?: number };
      if (failure.status === 409 || failure.code === "CONFLICT") {
        // Already mastered elsewhere: nothing to record, move on.
        advance(true);
      } else {
        setError(authFeedback(failure as never, "تعذّر حفظ المراجعة. حاول مجددًا."));
      }
    } finally {
      submitting.current = false;
    }
  };

  if (query.isError && items === null) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={authFeedback(query.error, "تعذّر تحميل مراجعة اليوم.")}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title="فشل تحميل المراجعة"
        />
      </AppShell>
    );
  }

  if (items === null) {
    return (
      <AppShell backgroundColor="surface.background">
        <View accessibilityLabel="جارٍ تحميل مراجعة اليوم" accessibilityRole="progressbar" accessible style={{ gap: spacing.lg }}>
          <AppSkeleton height={10} />
          <AppCard style={{ gap: spacing.md }} variant="elevated">
            <AppSkeleton height={20} width="40%" />
            <AppSkeleton height={22} />
            <AppSkeleton height={22} width="70%" />
          </AppCard>
        </View>
      </AppShell>
    );
  }

  if (!current) {
    const nothing = total === 0;
    return (
      <AppShell backgroundColor="surface.background" scroll>
        <View style={{ gap: spacing.xl }}>
          <AppSuccessState
            compact
            description={
              nothing
                ? "لا توجد أخطاء أو بطاقات مستحقة للمراجعة الآن."
                : `راجعت ${itemsPhrase(reviewed)}${skipped ? ` وتخطّينا ${skipped} متقنًا بالفعل` : ""}. سنذكّرك بالباقي في موعده.`
            }
            imageSource={assets.success.quizCompleted}
            title={nothing ? "لا شيء للمراجعة اليوم" : "أنهيت مراجعة اليوم"}
          />
          <View style={{ gap: spacing.md }}>
            <AppButton fullWidth onPress={() => navigation.navigate("MistakesNotebook")} title="افتح دفتر أخطائي" />
            <AppButton fullWidth onPress={() => navigateToTab(navigation, "Home")} title="العودة للرئيسية" variant="ghost" />
          </View>
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: getDirectionalRow(), justifyContent: "space-between" }}>
            <AppText color="text.secondary" variant="label">
              {`${index + 1} من ${total}`}
            </AppText>
            <AppText color="text.muted" variant="caption">
              {`تبقّى ${total - index}`}
            </AppText>
          </View>
          <AppProgressBar height={8} progress={index / total} tone="blue" />
        </View>

        <ReviewItemView item={current} key={queueItemKey(current)} revealed={revealed} />

        {error ? (
          <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" variant="bodySmall">
            {error}
          </AppText>
        ) : null}

        {revealed ? (
          <View style={{ gap: spacing.md }}>
            <AppText color="text.secondary" variant="label">
              كيف كان تذكّرك؟
            </AppText>
            {[RESULT_ORDER.slice(0, 2), RESULT_ORDER.slice(2)].map((row, rowIndex) => (
              <View key={rowIndex} style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
                {row.map(({ result, variant }) => (
                  <View key={result} style={{ flex: 1 }}>
                    <AppButton
                      disabled={busy}
                      fullWidth
                      onPress={() => void submit(result)}
                      testID={`review-${result}`}
                      title={RESULT_LABELS[result]}
                      variant={variant}
                    />
                  </View>
                ))}
              </View>
            ))}
          </View>
        ) : (
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="eye-outline" size={18} />}
            onPress={() => setRevealed(true)}
            testID="review-reveal"
            title="أظهر الإجابة"
          />
        )}
      </View>
    </AppShell>
  );
};
