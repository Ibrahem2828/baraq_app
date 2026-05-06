import React from "react";
import { Image, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import { AppButton, AppEmptyState, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { SourceCard } from "../components";
import { useStudentSourcesQuery } from "../api/sourcesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Sources">;

export const SourcesScreen = ({ navigation }: Props) => {
  const sourcesQuery = useStudentSourcesQuery();

  const sources = sourcesQuery.data?.results ?? [];

  return (
    <AppShell
      backgroundColor="surface.background"
      contentContainerStyle={{ gap: spacing["2xl"] }}
      scroll
    >
      <View style={{ gap: spacing["2xl"] }}>
        <View
          style={{
            flexDirection: getDirectionalRow(),
            alignItems: "center",
            gap: spacing.lg,
          }}
        >
          <View style={{ flex: 1, gap: spacing.sm }}>
            <AppText variant="h2" weight="bold">
              مصادري الدراسية
            </AppText>
            <AppText color="text.secondary" variant="body">
              ارفع كتابك أو محاضرتك، ثم استخدمها مع خُطى وفاحص ورشيد.
            </AppText>
            <AppButton
              onPress={() => navigation.navigate("SourceUpload")}
              title="رفع مصدر"
            />
          </View>
          <Image
            resizeMode="contain"
            source={assets.characters.rasheed.pointing}
            style={{ width: 96, height: 96 }}
          />
        </View>

        {sourcesQuery.isLoading ? (
          <AppLoading label="جاري تحميل مصادرك..." size="large" />
        ) : sourcesQuery.isError ? (
          <AppErrorState
            description={sourcesQuery.error.message}
            imageSource={assets.empty.apiError}
            onAction={() => void sourcesQuery.refetch()}
            title="تعذر تحميل المصادر"
          />
        ) : sources.length === 0 ? (
          <AppEmptyState
            actionLabel="رفع مصدر"
            description="ارفع كتابك أو محاضرتك ليبدأ برّاق بمساعدتك منها."
            imageSource={assets.empty.noResults}
            onAction={() => navigation.navigate("SourceUpload")}
            title="لم تضف أي مصادر بعد"
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {sources.map((source) => (
              <SourceCard
                key={source.id}
                onPress={() => navigation.navigate("SourceDetails", { sourceId: source.id })}
                source={source}
              />
            ))}
          </View>
        )}
      </View>
    </AppShell>
  );
};
