import { ui } from "../../../config/language";
import React from "react";
import { Image, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppBadge, AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { isCharacterAvailable } from "../../../config/featureFlags";
import { spacing } from "../../../theme";
import type { CharacterCapability, SourceCapabilities, SourceCharacter } from "../types";

type TargetType = "source" | "collection";
type CharacterActionConfig = { character: SourceCharacter; name: string; sourceLabel: string; collectionLabel: string; sourceMessage: string; collectionMessage: string; imageSource: React.ComponentProps<typeof Image>["source"] };
type Props = { targetType: TargetType; capabilities?: Partial<SourceCapabilities> | null; pendingCharacter?: SourceCharacter | null; onUseKhota: () => void; onUseFahes: () => void; onUseRasheed: () => void; onUseKholasa: () => void; onUseSada: () => void; };

const characterActions: CharacterActionConfig[] = [
  { character: "khota", name: "خُطى", sourceLabel: "إنشاء خطة من المصدر", collectionLabel: "إنشاء خطة من المجموعة", sourceMessage: "تنظم لك خطة دراسة من هذا المصدر.", collectionMessage: "تنظم لك خطة دراسة من هذه المجموعة.", imageSource: assets.characters.khota.thumbnail },
  { character: "fahes", name: "فاحص", sourceLabel: "إنشاء اختبار من المصدر", collectionLabel: "إنشاء اختبار من المجموعة", sourceMessage: "ينشئ اختبارًا من هذا المصدر.", collectionMessage: "ينشئ اختبارًا من هذه المجموعة.", imageSource: assets.characters.fahes.thumbnail },
  { character: "rasheed", name: "رشيد", sourceLabel: "طلب توصيات للمصدر", collectionLabel: "طلب توصيات للمجموعة", sourceMessage: "يقدم توصيات عملية لهذا المصدر.", collectionMessage: "يقدم توصيات عملية لهذه المجموعة.", imageSource: assets.characters.rasheed.thumbnail },
  { character: "kholasa", name: "خلاصة", sourceLabel: "تلخيص المصدر", collectionLabel: "تلخيص المجموعة", sourceMessage: "تلخص محتوى المصدر عند دعمه.", collectionMessage: "تلخص محتوى المجموعة عند دعمها.", imageSource: assets.characters.kholasa.thumbnail },
  { character: "sada", name: "صدى", sourceLabel: "تفريغ المصدر الصوتي", collectionLabel: "استخدام صدى للمجموعة", sourceMessage: "تفرّغ المصدر الصوتي عند دعمه.", collectionMessage: "تعمل فقط عندما يسمح الخادم بالمجموعة.", imageSource: assets.characters.sada.thumbnail },
];
const missingCapability: CharacterCapability = { available: false, actions: [], message: "تعذر التحقق من إتاحة هذه الشخصية. أعد تحميل القدرات ثم حاول مرة أخرى." };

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
      {characterActions.filter((item) => isCharacterAvailable(item.character)).map((item) => {
        const capability = capabilities?.[item.character] ?? missingCapability;
        const unavailable = !capability.available;
        const isPending = pendingCharacter === item.character;
        const message = capability.message || (targetType === "collection" ? item.collectionMessage : item.sourceMessage);

        return (
          <AppCard key={item.character} style={{ gap: spacing.md }} variant="elevated">
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.md }}>
              <Image resizeMode="contain" source={item.imageSource} style={{ width: 60, height: 60 }} />
              <View style={{ flex: 1, gap: spacing.xs }}>
                <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
                  <AppText variant="title" weight="bold">
                    {item.name}
                  </AppText>
                  <AppBadge
                    icon={
                      <AppIcon
                        color={capability.available ? "brand.green" : "brand.gold"}
                        name={capability.available ? "checkmark-circle" : "lock-closed-outline"}
                        size={12}
                      />
                    }
                    label={capability.available ? ui("متاح") : ui("غير متاح")}
                    tone={capability.available ? "green" : "gold"}
                  />
                </View>
                <AppText color="text.secondary" variant="bodySmall">
                  {message}
                </AppText>
              </View>
            </View>
            <AppButton
              disabled={unavailable || isPending}
              fullWidth
              leftIcon={<AppIcon color={unavailable ? "text.primary" : "text.inverse"} name="sparkles-outline" size={16} />}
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
