import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";

import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { AuthStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { AuthFormShell } from "../components/AuthFormShell";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export const ForgotPasswordScreen = ({ navigation }: Props) => (
  <AppScreen backgroundColor="surface.background" padding={false}>
    <AuthFormShell
      badgeLabel="استعادة الوصول"
      description="ميزة استعادة كلمة المرور ستتوفر قريبًا."
      title="استعادة كلمة المرور"
    >
      <AppCard style={{ gap: spacing.lg }} variant="elevated">
        <AppText color="text.secondary" variant="body">
          ميزة استعادة كلمة المرور ستتوفر قريبًا.
        </AppText>
        <AppButton fullWidth onPress={() => navigation.goBack()} title="العودة" variant="ghost" />
      </AppCard>
    </AuthFormShell>
  </AppScreen>
);
