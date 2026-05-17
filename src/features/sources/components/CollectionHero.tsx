import React from "react";
import { Image, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";

type Props = {
  title?: string;
  description?: string;
};

export const CollectionHero = ({
  title = "مكتبتي الدراسية",
  description = "أنشئ مجلدًا لكل مادة، وارفع داخله ملفاتك ومحاضراتك، ثم دع خُطى وفاحص ورشيد يساعدونك.",
}: Props) => (
  <AppCard style={{ gap: spacing.md }} variant="elevated">
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.lg }}>
      <View style={{ flex: 1, gap: spacing.sm }}>
        <AppText variant="h2" weight="bold">
          {title}
        </AppText>
        <AppText color="text.secondary" variant="body">
          {description}
        </AppText>
      </View>
      <Image resizeMode="contain" source={assets.characters.rasheed.pointing} style={{ width: 92, height: 92 }} />
    </View>
  </AppCard>
);
