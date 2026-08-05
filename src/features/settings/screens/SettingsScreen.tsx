import React from "react";
import { Alert, View } from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { useAuth } from "../../../hooks/useAuth";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";

type Props = { navigation: NativeStackNavigationProp<AppStackParamList> };
export const SettingsScreen = ({ navigation }: Props) => {
  const { logout } = useAuth();
  const confirmLogout = () => Alert.alert("هل تريد تسجيل الخروج؟", "ستُحذف بيانات الجلسة من هذا الجهاز.", [{ text: "إلغاء", style: "cancel" }, { text: "تسجيل الخروج", style: "destructive", onPress: () => void logout() }]);
  return <AppShell backgroundColor="surface.background" scroll><View style={{ gap: spacing.xl }}><AppCard style={{ gap: spacing.sm }} variant="elevated"><AppText variant="h2" weight="bold">الحساب والإعدادات</AppText><AppText color="text.secondary" variant="body">أدر حسابك وبياناتك الدراسية وخدمات برّاق.</AppText></AppCard><AppCard style={{ gap: spacing.md }} variant="elevated"><AppButton fullWidth onPress={() => navigation.navigate("Profile")} title="الملف الشخصي" variant="secondary" /><AppButton fullWidth onPress={() => navigation.navigate("SubjectsSelection")} title="المواد الدراسية" variant="secondary" /><AppButton fullWidth onPress={() => navigation.navigate("ChangePassword")} title="تغيير كلمة المرور" variant="secondary" /><AppButton fullWidth onPress={() => navigation.navigate("Subscription")} title="الخطة والاستخدام" variant="secondary" /><AppButton fullWidth onPress={() => navigation.navigate("Notifications")} title="الإشعارات" variant="secondary" /><AppButton fullWidth onPress={() => navigation.navigate("SupportTickets")} title="الدعم الفني" variant="secondary" /></AppCard><AppCard style={{ gap: spacing.md }} variant="default"><AppButton fullWidth onPress={() => navigation.navigate("PrivacyPolicy")} title="سياسة الخصوصية" variant="ghost" /><AppButton fullWidth onPress={() => navigation.navigate("Terms")} title="شروط الاستخدام" variant="ghost" /><AppButton fullWidth onPress={() => navigation.navigate("About")} title="حول برّاق" variant="ghost" /></AppCard><AppButton fullWidth onPress={confirmLogout} title="تسجيل الخروج" variant="danger" /></View></AppShell>;
};
