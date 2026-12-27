import { ui } from "../../config/language";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { AppButton, AppCard, AppText } from "../../components/ui";
import { spacing } from "../../theme";
import { nextCard } from "../conversation/content";
import { useReviewSession } from "./reviewSession";

type Props = { cards: { front: string; back: string }[]; summaryId: number; jobId?: string; rescue?: boolean };
export function StudyDeck({ cards, summaryId, jobId, rescue }: Props) {
  const { saved, mark } = useReviewSession();
  const focused = useIsFocused();
  const [onlyHard, filter] = useState(Boolean(rescue));
  const [position, move] = useState(0);
  const [shown, reveal] = useState<string>();
  const marked = (card: Props["cards"][number]) =>
    saved.find(item => item.summaryId === summaryId && item.front === card.front && item.back === card.back)?.mark;
  const difficult = cards.filter(card => marked(card) === "difficult");
  const deck = onlyHard ? difficult : cards;
  const index = Math.min(position, Math.max(0, deck.length - 1));
  const card = deck[index];
  useEffect(() => { if (!focused) reveal(undefined); }, [focused]);
  if (!cards.length) return <AppText>{ui("لا توجد بطاقات بإجابات محفوظة لهذا الملخّص.")}</AppText>;
  const step = (direction: number) => { reveal(undefined); move(nextCard(index, deck.length, direction)); };
  const classify = (value: "known" | "difficult") => {
    mark({ ...card, summaryId, jobId, mark: value });
    if (onlyHard && value === "known") { reveal(undefined); move(index); }
    else step(1);
  };
  return <AppCard variant="elevated" style={{ gap: spacing.md }}>
    <AppText variant="title" weight="bold">{ui("بطاقات المراجعة")}</AppText>
    <AppText>{ui("أعرفها")}{" "}{cards.filter(c => marked(c) === "known").length}{" "}{ui("· صعبة")}{" "}{difficult.length}</AppText>
    <AppButton title={onlyHard ? ui("جميع البطاقات") : ui("إنقاذ الامتحان · الصعبة فقط")} variant="secondary"
      onPress={() => { filter(!onlyHard); move(0); reveal(undefined); }} />
    {!card ? <AppText>{ui("لا توجد بطاقات صعبة هنا.")}</AppText> : <>
      <AppText color="text.secondary" accessibilityLiveRegion="polite">{index + 1} / {deck.length}</AppText>
      <AppText weight="semiBold" selectable>{card.front}</AppText>
      {focused && shown === card.front ? <>
        <AppText accessibilityLiveRegion="polite" selectable>{card.back}</AppText>
        <AppButton title={ui("أعرفها")} onPress={() => classify("known")} />
        <AppButton title={ui("صعبة")} variant="secondary" onPress={() => classify("difficult")} />
      </> : <AppButton title={ui("إظهار الإجابة")} onPress={() => reveal(card.front)} />}
      {deck.length > 1 ? <View style={{ gap: spacing.xs }}>
        <AppButton title={ui("التالية")} variant="secondary" onPress={() => step(1)} />
        <AppButton title={ui("السابقة")} variant="ghost" onPress={() => step(-1)} />
      </View> : null}
    </>}
    <AppText variant="caption" color="text.secondary">{ui("تُحفظ التصنيفات لهذه الجلسة فقط.")}</AppText>
  </AppCard>;
}
