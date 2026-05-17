import React from "react";
import { Image, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppBadge, AppButton, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { CharacterCapability, SourceCapabilities, SourceCharacter } from "../types";

type TargetType = "source" | "collection";

type CharacterActionConfig = {
  character: SourceCharacter;
  name: string;
  sourceLabel: string;
  collectionLabel: string;
  sourceMessage: string;
  collectionMessage: string;
  imageSource: React.ComponentProps<typeof Image>["source"];
};

type Props = {
  targetType: TargetType;
  capabilities?: Partial<SourceCapabilities> | null;
  pendingCharacter?: SourceCharacter | null;
  onUseKhota: () => void;
  onUseFahes: () => void;
  onUseRasheed: () => void;
  onUseKholasa: () => void;
  onUseSada: () => void;
};

const characterActions: CharacterActionConfig[] = [
  {
    character: "khota",
    name: "خُطى",
    sourceLabel: "استخدم هذا المصدر مع خُطى",
    collectionLabel: "استخدم هذا المجلد مع خُطى",
    sourceMessage: "حوّل المصدر إلى خطة مذاكرة.",
    collectionMessage: "حوّل المجلد إلى خطة مذاكرة.",
    imageSource: assets.characters.khota.thumbnail,
  },
  {
    character: "fahes",
    name: "فاحص",
    sourceLabel: "استخدم هذا المصدر مع فاحص",
    collectionLabel: "استخدم هذا المجلد مع فاحص",
    sourceMessage: "أنشئ اختبارًا من هذا المصدر.",
    collectionMessage: "أنشئ اختبارًا من مصادر المجلد.",
    imageSource: assets.characters.fahes.thumbnail,
  },
  {
    character: "rasheed",
    name: "رشيد",
    sourceLabel: "استخدم هذا المصدر مع رشيد",
    collectionLabel: "استخدم هذا المجلد مع رشيد",
    sourceMessage: "احصل على نصائح لتنظيم المصدر.",
    collectionMessage: "احصل على نصائح لتنظيم المجلد.",
    imageSource: assets.characters.rasheed.thumbnail,
  },
  {
    character: "kholasa",
    name: "خلاصة",
    sourceLabel: "خلاصة قريبًا",
    collectionLabel: "خلاصة قريبًا",
    sourceMessage: "تلخيص المصادر قريبًا.",
    collectionMessage: "تلخيص مصادر المجلد قريبًا.",
    imageSource: assets.characters.kholasa.thumbnail,
  },
  {
    character: "sada",
    name: "صدى",
    sourceLabel: "صدى قريبًا",
    collectionLabel: "صدى قريبًا",
    sourceMessage: "المحاضرات الصوتية قريبًا.",
    collectionMessage: "المحاضرات الصوتية قريبًا.",
    imageSource: assets.characters.sada.thumbnail,
  },
];

const fallbackCapability = (character: SourceCharacter, targetType: TargetType): CharacterCapability => {
  if (character === "kholasa") {
    return {
      available: false,
      actions: ["summarize"],
      message: targetType === "collection" ? "تلخيص مصادر المجلد قريبًا." : "تلخيص المصدر قريبًا.",
    };
  }

  if (character === "sada") {
    return {
      available: false,
      actions: ["voice_help"],
      message: "المحاضرات الصوتية قريبًا.",
    };
  }

  return {
    available: true,
    actions: [],
    message: "",
  };
};

export const LibraryCharacterActions = ({
  capabilities,
  onUseFahes,
  onUseKhota,
  onUseKholasa,
  onUseRasheed,
  onUseSada,
  pendingCharacter,
  targetType,
}: Props) => {
  const actionHandlers: Record<SourceCharacter, () => void> = {
    khota: onUseKhota,
    fahes: onUseFahes,
    rasheed: onUseRasheed,
    kholasa: onUseKholasa,
    sada: onUseSada,
  };

  return (
    <View style={{ gap: spacing.md }}>
      {characterActions.map((item) => {
        const capability = capabilities?.[item.character] ?? fallbackCapability(item.character, targetType);
        const unavailable = !capability.available;
        const isPending = pendingCharacter === item.character;
        const message =
          capability.message ||
          (targetType === "collection" ? item.collectionMessage : item.sourceMessage);

        return (
          <AppCard key={item.character} style={{ gap: spacing.md }} variant="elevated">
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
              <Image resizeMode="contain" source={item.imageSource} style={{ width: 60, height: 60 }} />
              <View style={{ flex: 1, gap: spacing.xs }}>
                <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
                  <AppText variant="title" weight="bold">
                    {item.name}
                  </AppText>
                  <AppBadge label={capability.available ? "متاح" : "قريبًا"} tone={capability.available ? "green" : "gold"} />
                </View>
                <AppText color="text.secondary" variant="bodySmall">
                  {message}
                </AppText>
              </View>
            </View>
            <AppButton
              disabled={isPending}
              fullWidth
              loading={isPending}
              onPress={actionHandlers[item.character]}
              title={targetType === "collection" ? item.collectionLabel : item.sourceLabel}
              variant={unavailable ? "secondary" : "primary"}
            />
          </AppCard>
        );
      })}
    </View>
  );
};
