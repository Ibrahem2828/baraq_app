import { ui } from "../../config/language";
import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { FadeInView, PressableScale } from "../animated";
import { assets } from "../../assets/assets";
import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { useAuth } from "../../hooks/useAuth";
import type { AppStackParamList } from "../../navigation/types";
import { radius, spacing } from "../../theme";
import { AppIcon, AppIconButton, AppText } from "../ui";

import { navigateToTab } from "../../navigation/navigateToTab";

type MenuEntry = {
  label: string;
  route?: "SourceUpload" | "TodayTasks" | "WeekPlan" | "Profile" | "SubjectsSelection" | "About";
  destructive?: boolean;
  onPress?: () => void;
};

type MenuSection = {
  title: string;
  items: MenuEntry[];
};

export const AppHeaderMenu = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { colors } = useAppTheme();
  const { logout, user } = useAuth();
  const [visible, setVisible] = useState(false);

  const confirmLogout = useCallback(() => {
    Alert.alert(ui("هل تريد تسجيل الخروج؟"), "", [
      { text: ui("إلغاء"), style: "cancel" },
      {
        text: ui("تسجيل الخروج"),
        style: "destructive",
        onPress: () => {
          void logout();
        },
      },
    ]);
  }, [logout]);

  const sections = useMemo<MenuSection[]>(
    () => [
      {
        title: "التعلم",
        items: [
          { label: "الرئيسية", onPress: () => navigateToTab(navigation, "Home") },
          { label: "مشاريعي", onPress: () => navigation.navigate("Projects") },
          { label: "المكتبة", onPress: () => navigateToTab(navigation, "Library") },
          { label: "ملخصات خُلاصة", onPress: () => navigateToTab(navigation, "Summaries") },
          { label: "خطط خُطى", onPress: () => navigateToTab(navigation, "Plans") },
          { label: "مهام اليوم", route: "TodayTasks" },
          { label: "خطة الأسبوع", route: "WeekPlan" },
          { label: "رفع مصدر", route: "SourceUpload" },
        ],
      },
      {
        title: "الحساب",
        items: [
          { label: "الملف الشخصي", route: "Profile" },
          { label: "اختيار المواد", route: "SubjectsSelection" },
          { label: "الاشتراك والتوكنز", onPress: () => navigation.navigate("Subscription") },
          { label: "الإعدادات", onPress: () => navigateToTab(navigation, "Account") },
          { label: "الدعم والمساعدة", onPress: () => navigation.navigate("SupportTickets") },
          { label: ui("تسجيل الخروج"), destructive: true, onPress: confirmLogout },
        ],
      },
    ],
    [confirmLogout, navigation],
  );

  const handleEntryPress = (entry: MenuEntry) => {
    setVisible(false);

    if (entry.onPress) {
      entry.onPress();
      return;
    }

    if (entry.route) {
      navigation.navigate(entry.route);
    }
  };

  return (
    <>
      <AppIconButton
        accessibilityLabel={ui("فتح قائمة برّاق")}
        icon={<AppIcon name="menu-outline" />}
        onPress={() => setVisible(true)}
        size="sm"
        variant="surface"
      />

      <Modal animationType="fade" onRequestClose={() => setVisible(false)} transparent visible={visible}>
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View
            style={{
              flex: 1,
              backgroundColor: colors.surface.scrim,
              justifyContent: "flex-start",
              paddingTop: 72,
              paddingHorizontal: spacing.lg,
            }}
          >
            <TouchableWithoutFeedback>
              <FadeInView fromScale={0.98} fromY={-8}>
                <View
                  style={{
                    alignSelf: "flex-end",
                    width: "90%",
                    maxWidth: 380,
                    maxHeight: "84%",
                    overflow: "hidden",
                    borderRadius: radius["2xl"],
                    borderWidth: 1,
                    borderColor: colors.surface.border,
                    backgroundColor: colors.surface.overlay,
                  }}
                >
                  <ScrollView
                    contentContainerStyle={{
                      padding: spacing.lg,
                      gap: spacing.lg,
                    }}
                    showsVerticalScrollIndicator={false}
                  >
                    <View style={{ gap: spacing.sm }}>
                      <View
                        style={{
                          flexDirection: getDirectionalRow(),
                          alignItems: "center",
                          gap: spacing.md,
                        }}
                      >
                        <Image
                          resizeMode="contain"
                          source={assets.logos.icon}
                          style={{ width: 44, height: 44 }}
                        />
                        <View style={{ flex: 1, gap: spacing.xs }}>
                          <AppText variant="title" weight="bold">{ui("برّاق")}</AppText>
                          <AppText color="text.secondary" variant="bodySmall">
                            {user?.full_name || user?.email || ui("قائمة برّاق")}
                          </AppText>
                        </View>
                      </View>
                    </View>

                    {sections.map((section, sectionIndex) => (
                      <FadeInView
                        delay={sectionIndex * 40}
                        fromY={8}
                        key={section.title}
                      >
                        <View
                          style={{
                            gap: spacing.sm,
                            paddingTop: sectionIndex === 0 ? 0 : spacing.sm,
                            borderTopWidth: sectionIndex === 0 ? 0 : 1,
                            borderTopColor: colors.surface.border,
                          }}
                        >
                          <AppText color="text.muted" variant="caption" weight="bold">
                            {ui(section.title)}
                          </AppText>

                          {section.items.map((entry, itemIndex) => (
                            <FadeInView
                              delay={sectionIndex * 50 + itemIndex * 35}
                              fromY={6}
                              key={entry.label}
                            >
                              <PressableScale
                                accessibilityRole="button"
                                onPress={() => handleEntryPress(entry)}
                                scaleTo={0.99}
                                style={({ pressed }) => ({
                                  borderRadius: radius.lg,
                                  borderWidth: 1,
                                  borderColor: entry.destructive
                                    ? colors.semantic.errorLight
                                    : colors.surface.border,
                                  backgroundColor: entry.destructive
                                    ? colors.semantic.errorLight
                                    : pressed
                                      ? colors.surface.muted
                                      : colors.surface.card,
                                  paddingHorizontal: spacing.lg,
                                  paddingVertical: spacing.md,
                                  opacity: pressed ? 0.94 : 1,
                                })}
                              >
                                <View
                                  style={{
                                    flexDirection: getDirectionalRow(),
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: spacing.md,
                                  }}
                                >
                                  <AppText
                                    color={entry.destructive ? "semantic.error" : "text.primary"}
                                    variant="body"
                                    weight="semiBold"
                                  >
                                    {ui(entry.label)}
                                  </AppText>
                                </View>
                              </PressableScale>
                            </FadeInView>
                          ))}
                        </View>
                      </FadeInView>
                    ))}
                  </ScrollView>
                </View>
              </FadeInView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};
