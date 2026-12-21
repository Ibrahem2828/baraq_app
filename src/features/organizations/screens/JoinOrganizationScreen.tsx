import React, { useRef, useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";

import { AppShell } from "../../../components/layout";
import { AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { spacing } from "../../../theme";
import { confirmJoin, getMemberships, previewJoin, type JoinPreview } from "../api/organizationsApi";

const statusLabel = (status: string): string => ({ pending: "بانتظار الموافقة", approved: "مقبول", rejected: "مرفوض", cancelled: "ملغي", canceled: "ملغي", active: "نشط" }[status] ?? "حالة غير معروفة");

export const JoinOrganizationScreen = () => {
  const [code, setCode] = useState("");
  const [preview, setPreview] = useState<JoinPreview | null>(null);
  const [previewCode, setPreviewCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const memberships = useQuery({ queryKey: ["memberships", "list"], queryFn: getMemberships, retry: false });

  const previewInvitation = async () => {
    const candidate = code.trim();
    if (!candidate || working.current) return;
    working.current = true; setBusy(true); setError(null); setNotice(null);
    try {
      const result = await previewJoin(candidate);
      setPreview(result); setPreviewCode(candidate);
    } catch (reason) { setError(normalizeApiError(reason).message); }
    finally { working.current = false; setBusy(false); }
  };
  const confirmInvitation = async () => {
    if (!previewCode || working.current) return;
    working.current = true; setBusy(true); setError(null);
    try {
      await confirmJoin(previewCode);
      setPreview(null); setPreviewCode(""); setCode("");
      setNotice("أُرسل طلب الانضمام. ستظهر العضوية بعد الموافقة.");
      void memberships.refetch();
    } catch (reason) { setError(normalizeApiError(reason).message); }
    finally { working.current = false; setBusy(false); }
  };
  const reset = () => { setPreview(null); setPreviewCode(""); setError(null); };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.xl }}>
        <AppText variant="h2" weight="bold">الانضمام لجهة تعليمية</AppText>
        <AppText color="text.secondary">أدخل رمز الدعوة لمراجعة الجهة قبل إرسال طلب الانضمام.</AppText>
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          {preview ? <>
            <AppText variant="title" weight="bold">{preview.organization.name}</AppText>
            {preview.classroom ? <AppText>الصف: {preview.classroom.name}</AppText> : null}
            <AppText color="text.secondary">إرسال الطلب لا يعني الانضمام فورًا؛ تنتظر موافقة الجهة.</AppText>
            <AppButton disabled={busy} fullWidth loading={busy} onPress={() => void confirmInvitation()} title="إرسال طلب الانضمام" />
            <AppButton disabled={busy} fullWidth onPress={reset} title="تغيير الرمز" variant="outline" />
          </> : <>
            <AppTextInput autoCapitalize="none" inputDirection="ltr" label="رمز الدعوة" onChangeText={(value) => { setCode(value); setError(null); }} value={code} />
            <AppButton disabled={!code.trim() || busy} fullWidth loading={busy} onPress={() => void previewInvitation()} title="مراجعة الدعوة" />
          </>}
          {error ? <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error">{error}</AppText> : null}
          {notice ? <AppText accessibilityLiveRegion="polite" color="semantic.success">{notice}</AppText> : null}
        </AppCard>
        <AppCard style={{ gap: spacing.md }}>
          <AppText variant="title" weight="bold">الجهات وطلبات الانضمام</AppText>
          {memberships.isLoading ? <AppText>جارٍ تحميل العضويات...</AppText> : null}
          {memberships.isError ? <><AppText color="semantic.error">تعذر تحميل العضويات.</AppText><AppButton onPress={() => void memberships.refetch()} title="إعادة المحاولة" variant="outline" /></> : null}
          {memberships.data?.organizations.map((item, index) => <AppText key={`org-${index}`}>{item.organization.name} — {statusLabel(item.status)}</AppText>)}
          {memberships.data?.classes.map((item, index) => <AppText key={`class-${index}`}>{item.organization.name} / {item.classroom.name} — {statusLabel(item.status)}</AppText>)}
          {memberships.data?.join_requests.map((item) => <AppText key={item.public_id}>{item.organization.name}{item.classroom ? ` / ${item.classroom.name}` : ""} — {statusLabel(item.status)}</AppText>)}
          {memberships.data && !memberships.data.organizations.length && !memberships.data.classes.length && !memberships.data.join_requests.length ? <AppText color="text.secondary">لا توجد عضويات أو طلبات بعد.</AppText> : null}
        </AppCard>
      </View>
    </AppShell>
  );
};
