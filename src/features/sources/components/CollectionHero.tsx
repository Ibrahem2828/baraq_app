import { ui } from "../../../config/language";
import React from "react";
import { Image, View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppBadge, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";

type Props = {
  title?: string;
  description?: string;
};

export const CollectionHero = ({
  title = "مكتبتي الدراسية",
  description = "أنشئ مجلدًا لكل مادة، وارفع محاضراتك ومصادرك، ثم استخدم خُطى وفاحص ورشيد لدعم دراستك.",
}: Props) => (
  <AppCard style={{ gap: spacing.md }} variant="elevated">
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.lg }}>
      <View style={{ flex: 1, gap: spacing.sm }}>
        <AppBadge
          icon={<AppIcon color="brand.blue" name="folder-open-outline" size={13} />}
          label={ui("مكتبتي")}
          tone="blue"
        />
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
