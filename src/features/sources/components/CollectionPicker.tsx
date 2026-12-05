import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import type { SourceId, StudentSourceCollection } from "../types";

type Props = {
  collections: StudentSourceCollection[];
  selectedCollectionId?: SourceId | null;
  lockedCollectionName?: string | null;
  loading?: boolean;
  onSelect: (id: SourceId | null) => void;
  onCreate: () => void;
};

export const CollectionPicker = ({
  collections,
  lockedCollectionName,
  loading = false,
  onCreate,
  onSelect,
  selectedCollectionId,
}: Props) => {
  if (lockedCollectionName) {
    return (
      <AppCard style={{ gap: spacing.sm }} variant="muted">
        <AppText variant="label" weight="medium">
          المجلد
        </AppText>
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppIcon color="text.secondary" name="folder-outline" size={16} />
          <AppText variant="title" weight="bold">
            {lockedCollectionName}
          </AppText>
        </View>
        <AppText color="text.secondary" variant="caption">
          سيتم رفع المصدر داخل هذا المجلد.
        </AppText>
      </AppCard>
    );
  }

  return (
    <AppCard style={{ gap: spacing.md }} variant="default">
      <View style={{ gap: spacing.xs }}>
        <AppText variant="label" weight="medium">
          المجلد اختياري
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          اختر مجلدًا لتنظيم المصدر، أو ارفعه بدون مجلد.
        </AppText>
      </View>

      {loading ? (
        <AppText color="text.secondary" variant="bodySmall">
          جاري تحميل المجلدات...
        </AppText>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <AppButton
            fullWidth
            leftIcon={
              <AppIcon color={selectedCollectionId ? "text.primary" : "text.inverse"} name="close-circle-outline" size={16} />
            }
            onPress={() => onSelect(null)}
            title="بدون مجلد"
            variant={selectedCollectionId ? "secondary" : "primary"}
          />
          {collections.map((collection) => {
            const isSelected = String(selectedCollectionId) === String(collection.id);
            return (
              <AppButton
                fullWidth
                key={collection.id}
                leftIcon={<AppIcon color={isSelected ? "text.inverse" : "text.secondary"} name="folder-outline" size={16} />}
                onPress={() => onSelect(collection.id)}
                title={collection.name}
                variant={isSelected ? "primary" : "secondary"}
              />
            );
          })}
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="brand.primary" name="add-circle-outline" size={16} />}
            onPress={onCreate}
            title="إنشاء مجلد جديد"
            variant="ghost"
          />
        </View>
      )}
    </AppCard>
  );
};
