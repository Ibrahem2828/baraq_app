import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { QUEUE_LIMIT, useDueReviewCount } from "../api/mistakesQueries";

/** Home entry to today's spaced review, with the due count; silent until the queue has loaded. */
export const ReviewEntryCard = ({ onOpenNotebook, onOpenReview }: { onOpenNotebook: () => void; onOpenReview: () => void }) => {
  const { count, isSuccess } = useDueReviewCount();
  if (!isSuccess) return null;
  const countLabel = count >= QUEUE_LIMIT ? `${QUEUE_LIMIT}+` : String(count);
  return (
    <AppCard
      onPress={count > 0 ? onOpenReview : onOpenNotebook}
      style={{ gap: spacing.xs }}
      variant="elevated"
    >
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
        <AppIcon color="brand.primary" name="albums-outline" size={22} />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <AppText variant="title" weight="semiBold">{ui("مراجعة اليوم")}</AppText>
          <AppText color="text.secondary" variant="caption">
            {count > 0 ? ui("أخطاؤك وبطاقاتك المستحقة للمراجعة الآن") : ui("لا توجد عناصر مستحقة. افتح دفتر أخطائي")}
          </AppText>
        </View>
        {count > 0 ? <AppBadge label={countLabel} tone="gold" variant="solid" /> : null}
        <AppIcon color="text.muted" name="chevron-back" size={18} />
      </View>
    </AppCard>
  );
};
