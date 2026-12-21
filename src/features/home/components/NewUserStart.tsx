import React from "react";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppButton, AppEmptyState, AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import { SectionCard, Step } from "./SectionCard";

type Props = { showAdvicePlaceholder: boolean; onUpload: () => void };

export const NewUserStart = ({ onUpload, showAdvicePlaceholder }: Props) => (
  <>
    <SectionCard>
      <AppText variant="title" weight="bold">
        ابدأ من ملفك الدراسي
      </AppText>
      <View style={{ gap: spacing.md }}>
        <Step icon="cloud-upload-outline" text="ارفع ملفًا أو محاضرة من موادك." />
        <Step icon="document-text-outline" text="اطلب من خلاصة ملخّصًا وبطاقات مراجعة." />
        <Step icon="calendar-outline" text="اطلب من خُطى خطة دراسية أو رتّبها بنفسك." />
      </View>
      <AppButton fullWidth onPress={onUpload} title="ارفع أول ملف دراسي" />
    </SectionCard>
    {showAdvicePlaceholder ? (
      <AppEmptyState
        compact
        description="سأعطيك نصائح بعد أول اختبار تحلّه."
        imageSource={assets.characters.rasheed.advice}
        title="نصائح رشيد"
      />
    ) : null}
  </>
);
