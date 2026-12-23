import React, { useMemo, useState } from "react";
import { View } from "react-native";

import { assets } from "../../../assets/assets";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppCard,
  AppChip,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { spacing } from "../../../theme";
import { isHealthFaculty } from "../../profile/utils/studentType";
import { useHealthReferenceQuery } from "../api/referenceQueries";
import { LatinText } from "../components/LatinText";
import { NoticeBanner } from "../components/NoticeBanner";
import { filterDrugClasses, filterTerms, pickDisclaimer } from "../utils/referenceSearch";
import type { DrugClass, ReferenceTerm } from "../types";

type Tab = "terms" | "drugs";

const TermCard = ({ item }: { item: ReferenceTerm }) => (
  <AppCard style={{ gap: spacing.xs }} variant="default">
    <LatinText variant="title" weight="semiBold">
      {item.term}
    </LatinText>
    <AppText color="text.secondary" variant="bodySmall" weight="medium">
      {item.term_ar}
    </AppText>
    <AppText variant="bodySmall">{item.definition_ar}</AppText>
  </AppCard>
);

const DrugClassCard = ({ item }: { item: DrugClass }) => (
  <AppCard style={{ gap: spacing.xs }} variant="default">
    <LatinText variant="title" weight="semiBold">
      {item.name}
    </LatinText>
    <AppText color="text.secondary" variant="bodySmall" weight="medium">
      {item.name_ar}
    </AppText>
    {item.examples.length > 0 ? (
      <View style={{ gap: 2 }}>
        <AppText color="text.muted" variant="caption">
          أمثلة
        </AppText>
        <LatinText variant="bodySmall">{item.examples.join(", ")}</LatinText>
      </View>
    ) : null}
    <AppText variant="bodySmall">
      <AppText variant="bodySmall" weight="semiBold">
        آلية التأثير: 
      </AppText>
      {item.mechanism_ar}
    </AppText>
    <AppText variant="bodySmall">
      <AppText variant="bodySmall" weight="semiBold">
        أعراض جانبية: 
      </AppText>
      {item.adverse_ar}
    </AppText>
  </AppCard>
);

export const StudyReferenceScreen = () => {
  const { studentProfile } = useAuth();
  const faculty = isHealthFaculty(studentProfile?.faculty) ? studentProfile.faculty : undefined;
  const query = useHealthReferenceQuery(faculty);
  const [tab, setTab] = useState<Tab>("terms");
  const [search, setSearch] = useState("");

  const terms = useMemo(() => filterTerms(query.data?.terms ?? [], search), [query.data, search]);
  const drugs = useMemo(() => filterDrugClasses(query.data?.drug_classes ?? [], search), [query.data, search]);
  const results = tab === "terms" ? terms.length : drugs.length;

  if (!faculty) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppEmptyState
          description="اختر الطب البشري أو الصيدلة أو طب الأسنان في ملفك الدراسي لتظهر لك المراجع."
          imageSource={assets.empty.noResults}
          title="المرجع الدراسي غير متاح لملفك"
        />
      </AppShell>
    );
  }

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل المرجع..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (query.isError || !query.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description="تعذّر تحميل المرجع الدراسي. تحقق من الاتصال وحاول مجددًا."
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title="فشل تحميل المرجع"
        />
      </AppShell>
    );
  }

  const disclaimer = pickDisclaimer(query.data.disclaimer, "ar");

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.lg }}>
        {disclaimer ? <NoticeBanner testID="reference-disclaimer" text={disclaimer} /> : null}

        <AppTextInput
          autoCapitalize="none"
          leftElement={<AppIcon color="text.secondary" name="search-outline" size={18} />}
          onChangeText={setSearch}
          placeholder="ابحث بالعربية أو بالإنجليزية"
          value={search}
        />

        <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
          <AppChip label={`المصطلحات (${terms.length})`} onPress={() => setTab("terms")} selected={tab === "terms"} />
          <AppChip label={`فئات الأدوية (${drugs.length})`} onPress={() => setTab("drugs")} selected={tab === "drugs"} />
        </View>

        {results === 0 ? (
          <AppEmptyState
            compact
            description={search ? "جرّب كلمة أخرى." : "لا توجد عناصر في هذه القائمة بعد."}
            imageSource={assets.empty.noResults}
            title="لا نتائج"
          />
        ) : tab === "terms" ? (
          terms.map((item) => <TermCard item={item} key={item.term} />)
        ) : (
          drugs.map((item) => <DrugClassCard item={item} key={item.name} />)
        )}
      </View>
    </AppShell>
  );
};
