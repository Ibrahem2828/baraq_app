import React from "react";
import { View } from "react-native";

import { AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { isCharacterAvailable, type MobileCharacterKey } from "../../../config/featureFlags";
import { spacing } from "../../../theme";

type Member = { key: MobileCharacterKey; name: string; job: string };

/** The rest of the Baraq team, in the order they are planned to arrive. */
const TEAM: readonly Member[] = [
  { key: "fahes", name: "فاحص", job: "اختبارات من مصادرك" },
  { key: "rasheed", name: "رشيد", job: "توصيات من أدائك" },
  { key: "sada", name: "صدى", job: "تفريغ محاضراتك الصوتية" },
];

/**
 * Announces the assistants this build does not expose yet.
 *
 * Deliberately not pressable: an entry here has no route registered, so a tap
 * would have nowhere to go. It tells the student the team is growing without
 * offering a door that opens onto nothing.
 */
export const ComingSoon = () => {
  const waiting = TEAM.filter(member => !isCharacterAvailable(member.key));
  if (waiting.length === 0) return null;

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText color="text.muted" variant="caption" weight="medium">
        بقية فريق برّاق — قريباً
      </AppText>
      <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
        {waiting.map(member => (
          <AppCard key={member.key} style={{ flex: 1, gap: 4, opacity: 0.7 }}>
            <AppIcon color="text.muted" name="time-outline" size={18} />
            <AppText variant="label" weight="bold">
              {member.name}
            </AppText>
            <AppText color="text.muted" variant="caption">
              {member.job}
            </AppText>
          </AppCard>
        ))}
      </View>
    </View>
  );
};
