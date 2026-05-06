import React from "react";
import { Image, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppBadge, AppButton, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { CharacterCapability, SourceCapabilities, SourceCharacter } from "../types";

type CharacterActionConfig = {
  character: SourceCharacter;
  name: string;
  actionLabel: string;
  unavailableLabel: string;
  imageSource: React.ComponentProps<typeof Image>["source"];
};

type Props = {
  capabilities?: Partial<SourceCapabilities> | null;
  pendingCharacter?: SourceCharacter | null;
  onUse: (character: SourceCharacter) => void;
};

const characterActions: CharacterActionConfig[] = [
  {
    character: "khota",
    name: "خُطى",
    actionLabel: "إنشاء خطة",
    unavailableLabel: "خُطى غير متاحة لهذا المصدر",
    imageSource: assets.characters.khota.thumbnail,
  },
  {
    character: "fahes",
    name: "فاحص",
    actionLabel: "إنشاء اختبار",
    unavailableLabel: "فاحص غير متاح لهذا المصدر",
    imageSource: assets.characters.fahes.thumbnail,
  },
  {
    character: "rasheed",
    name: "رشيد",
    actionLabel: "طلب إرشادات",
    unavailableLabel: "رشيد غير متاح لهذا المصدر",
    imageSource: assets.characters.rasheed.thumbnail,
  },
  {
    character: "kholasa",
    name: "خلاصة",
    actionLabel: "عرض الحالة",
    unavailableLabel: "خلاصة قريبًا",
    imageSource: assets.characters.kholasa.thumbnail,
  },
  {
    character: "sada",
    name: "صدى",
    actionLabel: "عرض الحالة",
    unavailableLabel: "صدى قريبًا",
    imageSource: assets.characters.sada.thumbnail,
  },
];

const fallbackCapability = (character: SourceCharacter): CharacterCapability => {
  if (character === "kholasa") {
    return {
      available: false,
      actions: ["summarize"],
      message: "خلاصة غير متوفرة حاليًا. قريبًا ستساعدك في تلخيص مصادر الدراسة.",
    };
  }

  if (character === "sada") {
    return {
      available: false,
      actions: ["voice_help"],
      message: "صدى غير متوفر حاليًا. قريبًا سيساعدك في المحاضرات الصوتية.",
    };
  }

  return {
    available: true,
    actions: [],
    message: "متاح لهذا المصدر إذا كان الباك يسمح بذلك.",
  };
};

export const SourceCharacterActions = ({
  capabilities,
  onUse,
  pendingCharacter,
}: Props) => (
  <View style={{ gap: spacing.md }}>
    {characterActions.map((item) => {
      const capability = capabilities?.[item.character] ?? fallbackCapability(item.character);
      const unavailable = !capability.available;
      const isPending = pendingCharacter === item.character;

      return (
        <AppCard key={item.character} style={{ gap: spacing.md }} variant="elevated">
          <View
            style={{
              flexDirection: getDirectionalRow(),
              alignItems: "center",
              gap: spacing.md,
            }}
          >
            <Image
              resizeMode="contain"
              source={item.imageSource}
              style={{ width: 64, height: 64 }}
            />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
                <AppText variant="title" weight="bold">
                  {item.name}
                </AppText>
                <AppBadge label={capability.available ? "متاح" : "قريبًا"} tone={capability.available ? "green" : "gold"} />
              </View>
              <AppText color="text.secondary" variant="bodySmall">
                {capability.message || (unavailable ? item.unavailableLabel : "جاهز للاستخدام مع هذا المصدر.")}
              </AppText>
            </View>
          </View>

          <AppButton
            disabled={isPending}
            fullWidth
            loading={isPending}
            onPress={() => onUse(item.character)}
            title={unavailable ? item.unavailableLabel : item.actionLabel}
            variant={unavailable ? "secondary" : "primary"}
          />
        </AppCard>
      );
    })}
  </View>
);
