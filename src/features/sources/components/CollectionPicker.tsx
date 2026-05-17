import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppText } from "../../../components/ui";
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
        <AppText variant="title" weight="bold">
          {lockedCollectionName}
        </AppText>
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
            onPress={() => onSelect(null)}
            title="بدون مجلد"
            variant={selectedCollectionId ? "secondary" : "primary"}
          />
          {collections.map((collection) => (
            <AppButton
              fullWidth
              key={collection.id}
              onPress={() => onSelect(collection.id)}
              title={collection.name}
              variant={String(selectedCollectionId) === String(collection.id) ? "primary" : "secondary"}
            />
          ))}
          <AppButton fullWidth onPress={onCreate} title="إنشاء مجلد جديد" variant="ghost" />
        </View>
      )}
    </AppCard>
  );
};
