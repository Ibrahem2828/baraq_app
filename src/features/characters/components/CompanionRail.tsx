import { ui } from "../../../config/language";
import React from "react";
import { Image, Pressable, View } from "react-native";
import { AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { spacing } from "../../../theme";

const roster = [
  ["kholasa", "خُلاصة", require("../../../assets/characters/kholasa/stitch.png")],
  ["fahes", "فاحص", require("../../../assets/characters/fahes/stitch.png")],
  ["khota", "خُطى", require("../../../assets/characters/khota/stitch.png")],
  ["sada", "صدى", require("../../../assets/characters/sada/stitch.png")],
  ["rasheed", "رشيد", require("../../../assets/characters/rasheed/stitch.png")],
] as const;

type Assistant = "kholasa" | "khota";
export type OtherCompanion = "fahes" | "sada" | "rasheed";
type Props = { assistant: Assistant; choose: (key: Assistant) => void; openCompanion?: (key: OtherCompanion) => void; busy?: boolean };

export function CompanionRail({ assistant, choose, openCompanion, busy = false }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", justifyContent: "space-around" }}>
        {roster.map(([key, name, image]) => {
          const enabled = isCharacterAvailable(key) && (key === "kholasa" || key === "khota" || Boolean(openCompanion));
          const selected = key === assistant;
          return (
            <Pressable key={key} accessibilityRole="button" accessibilityLabel={enabled ? name : name + " غير متاح"}
              accessibilityState={{ selected, disabled: busy || !enabled }} disabled={busy || !enabled}
              onPress={() => { if (key === "kholasa" || key === "khota") choose(key); else openCompanion?.(key); }}
              style={{ minWidth: 48, alignItems: "center", gap: spacing.xs, opacity: enabled ? 1 : 0.55 }}>
              <Image source={image} style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2,
                borderColor: selected ? colors.characters[key] : colors.surface.border }} />
              <AppText variant="caption" color={selected ? colors.characters[key] : "text.secondary"}>{name}</AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText weight="bold" color={colors.characters[assistant]}>
        {assistant === "kholasa" ? ui("خُلاصة • التلخيص واستخراج الجوهر") : ui("خُطى • تنظيم خطة المذاكرة")}
      </AppText>
    </View>
  );
}

export function CompanionHeading({ character, title }: { character: typeof roster[number][0]; title: string }) {
  const { colors } = useAppTheme();
  const item = roster.find(entry => entry[0] === character);
  return (
    <View style={{ flexDirection: getDirectionalRow(), gap: spacing.md, alignItems: "center" }}>
      <Image source={item?.[2]} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.characters[character] }} />
      <AppText style={{ flex: 1 }} accessibilityRole="header" weight="bold" variant="title">{title}</AppText>
    </View>
  );
}
