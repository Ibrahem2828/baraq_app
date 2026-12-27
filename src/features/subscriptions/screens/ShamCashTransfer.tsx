import { ui , uiFormat } from "../../../config/language";
import React, { useState } from "react";
import { Image, Modal, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";

export const SHAM_CASH_ACCOUNT = "311aaa83225199c444a79dc92fe7c6e9";
const card = require("../../../../assets/sham-cash-account.png");
const cardLabel = "رمز QR لحساب برّاق في شام كاش";

export function ShamCashTransfer({ amount, currency }: { amount: string; currency: string }) {
  const [expanded, setExpanded] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function copyAccount() {
    try {
      if (await Clipboard.setStringAsync(SHAM_CASH_ACCOUNT)) {
        setFeedback("تم نسخ رقم الحساب.");
        return;
      }
    } catch {
      // The account number can still be selected and copied manually.
    }
    setFeedback("يمكنك تحديد رقم الحساب ونسخه يدويًا.");
  }

  return (
    <AppCard style={styles.details}>
      <AppText weight="bold">{uiFormat("حوّل ⁦{0} {1}⁩ عبر شام كاش", amount, currency)}</AppText>
      <AppText color="text.secondary" variant="bodySmall">{ui("امسح رمز الحساب في شام كاش أو انسخ رقم الحساب للتحويل من الجوال نفسه.")}</AppText>
      <Image source={card} resizeMode="contain" accessibilityLabel={cardLabel} style={styles.thumbnail} />
      <AppText color="text.secondary" variant="caption">{ui("رقم حساب شام كاش")}</AppText>
      <AppText selectable variant="bodySmall">{SHAM_CASH_ACCOUNT}</AppText>
      <View style={[styles.actions, { flexDirection: getDirectionalRow() }]}>
        <AppButton size="sm" variant="outline" title={ui("نسخ رقم الحساب")} onPress={() => void copyAccount()} />
        <AppButton size="sm" variant="ghost" title={ui("تكبير الرمز")} onPress={() => setExpanded(true)} />
      </View>
      {feedback ? <AppText accessibilityRole="alert" variant="caption">{feedback}</AppText> : null}
      <Modal visible={expanded} transparent animationType="fade" onRequestClose={() => setExpanded(false)}>
        <View style={styles.overlay} accessibilityViewIsModal>
          <AppCard style={styles.dialog}>
            <AppText weight="bold">{cardLabel}</AppText>
            <Image source={card} resizeMode="contain" accessibilityLabel={cardLabel} style={styles.fullCard} />
            <AppButton variant="secondary" title={ui("إغلاق الرمز")} onPress={() => setExpanded(false)} />
          </AppCard>
        </View>
      </Modal>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  details: { gap: spacing.sm },
  thumbnail: { alignSelf: "center", width: 144, height: 192 },
  actions: { flexWrap: "wrap", gap: spacing.xs },
  overlay: { flex: 1, justifyContent: "center", padding: spacing.lg, backgroundColor: "rgba(0,0,0,0.6)" },
  dialog: { height: "82%", gap: spacing.md },
  fullCard: { flex: 1, width: "100%" },
});
