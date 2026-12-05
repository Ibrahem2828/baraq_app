import React, { useState } from "react";
import { Alert, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { featureFlags } from "../../../config/featureFlags";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { isAccountDeletionContractComplete } from "../config";
import { accountDeletionErrorMessage, executeAccountDeletion, unavailableAccountDeletionAdapter } from "../service";
import { normalizeApiError } from "../../../services/api/errorNormalizer";

type Props = NativeStackScreenProps<AppStackParamList, "AccountDeletion">;

export const AccountDeletionScreen = ({ navigation }: Props) => {
  const [confirmed, setConfirmed] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const available = featureFlags.accountDeletion && isAccountDeletionContractComplete;

  const requestFinalConfirmation = () => {
    if (!available || isDeleting) return;
    Alert.alert(
      "تأكيد نهائي لحذف الحساب",
      "هذا الإجراء نهائي ولا يمكن التراجع عنه.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف نهائي",
          style: "destructive",
          onPress: () => {
            setIsDeleting(true);
            setError(null);
            void executeAccountDeletion(unavailableAccountDeletionAdapter, {})
              .catch((unknownError) => setError(accountDeletionErrorMessage(normalizeApiError(unknownError))))
              .finally(() => setIsDeleting(false));
          },
        },
      ],
    );
  };

  return (
    <AppShell backgroundColor="surface.background" scroll showCharacterBar={false}>
      <View style={{ gap: spacing.xl }}>
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <AppIcon color="semantic.error" name="warning-outline" size={32} />
          <AppText variant="h2" weight="bold">حذف الحساب</AppText>
          <AppText color="text.secondary" variant="body">
            سيُحذف حسابك وملفك الدراسي والمصادر والخطط والاختبارات والنتائج المرتبطة به. قد تُحتفظ سجلات محدودة عندما يفرض القانون ذلك.
          </AppText>
          <AppText color="semantic.warning" variant="bodySmall">
            حذف الحساب لا يضمن إلغاء اشتراك متجر التطبيقات. ألغِ الاشتراك من المتجر أولًا إن كان نشطًا.
          </AppText>
        </AppCard>

        {!available ? (
          <AppCard style={{ gap: spacing.sm }} variant="muted">
            <AppText variant="title" weight="bold">الميزة غير متاحة بعد</AppText>
            <AppText color="text.secondary" variant="bodySmall">
              ربط الحذف بالخادم محجوب حتى يزوّد المالك عقد نقطة النهاية وإعادة التحقق كاملًا. لم يتم إرسال أي طلب.
            </AppText>
          </AppCard>
        ) : null}

        {error ? <AppText accessibilityLiveRegion="assertive" color="semantic.error">{error}</AppText> : null}

        <AppButton
          accessibilityHint="ينقلك إلى التأكيد النهائي قبل حذف الحساب"
          disabled={!available || isDeleting}
          fullWidth
          onPress={() => setConfirmed(true)}
          title="أفهم النتائج وأريد المتابعة"
          variant="danger"
        />
        {confirmed ? (
          <AppButton
            accessibilityHint="يفتح نافذة التأكيد النهائي"
            fullWidth
            loading={isDeleting}
            onPress={requestFinalConfirmation}
            title="طلب الحذف النهائي"
            variant="danger"
          />
        ) : null}
        <AppButton fullWidth onPress={() => navigation.goBack()} title="العودة إلى الإعدادات" variant="secondary" />
      </View>
    </AppShell>
  );
};
