import React, { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { apiRoute } from "../../../config/api";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { spacing } from "../../../theme";
import { checkedWallet, currencyLabel, validRef, type Wallet } from "../wallet";
import { SHAM_CASH_ACCOUNT, ShamCashTransfer } from "./ShamCashTransfer";

const url = apiRoute("subscriptions/wallet/");
const kinds = { welcome: "ترحيب", cash: "شحن شام كاش", usage: "استهلاك" };
const states = { pending: "قيد المراجعة", rejected: "مرفوض", credited: "تمت الموافقة وإضافة الرصيد" };
export function WalletCard() {
  const id = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  const session = getSessionGeneration();
  return id ? <Panel key={id + "/" + session} owner={id} session={session} /> : null;
}

function Panel({ owner, session }: { owner: number; session: number }) {
  const [open, toggle] = useState(false);
  const [page, changePage] = useState(1);
  const [quote, select] = useState("");
  const [reference, enter] = useState("");
  const [file, attach] = useState<DocumentPicker.DocumentPickerAsset>();
  const [notice, show] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const current = () => getSessionGeneration() === session && useAuthStore.getState().user?.id === owner
    && useAuthStore.getState().isAuthenticated;
  const query = useQuery({
    queryKey: ["wallet", owner, session, page], enabled: open, retry: false, gcTime: 0,
    queryFn: async () => {
      const result = await apiClient.get(url, { params: { page } });
      if (!current()) throw new Error("Session changed");
      return checkedWallet(unwrapEnvelope<Wallet>(result.data));
    },
  });
  const w = query.isSuccess ? query.data : undefined;
  const offer = w?.packages.find(o => o.quote === quote);
  const choose = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/jpeg", "image/png"], multiple: false, copyToCacheDirectory: true,
      });
      if (!current() || result.canceled) return;
      const item = result.assets[0];
      if (!item || !["image/jpeg","image/png"].includes(item.mimeType ?? "") ||
        (item.size != null && (item.size < 1 || item.size > 3145728))) {
        attach(undefined);
        show("اختر صورة JPEG أو PNG بحجم لا يتجاوز ٣ ميغابايت.");
        return;
      }
      attach(item);
      show("");
    } catch { show("تعذّر اختيار الإيصال."); }
    finally { lock.current = false; setBusy(false); }
  };
  const submit = async (claim: boolean) => {
    if (!current() || lock.current || !w || query.isFetching || page !== 1) return;
    lock.current = true;
    setBusy(true);
    show("");
    try {
      if (claim) {
        if (w.claimed) return;
        await apiClient.post(url, {});
      } else {
        if (!offer || !file || !validRef(reference)) return;
        const body = new FormData();
        body.append("quote", offer.quote);
        body.append("reference", reference);
        body.append("receipt", { uri: file.uri, name: "receipt." + (file.mimeType === "image/png" ? "png" : "jpg"),
          type: file.mimeType } as unknown as Blob);
        await apiClient.post(apiRoute("subscriptions/wallet/receipts/"), body, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (current()) {
          attach(undefined);
          enter("");
          select("");
          show("وصل طلبك وهو قيد المراجعة. سيُضاف الرصيد فور الموافقة.");
        }
      }
      if (current()) await query.refetch();
    } catch {
      if (current()) {
        show("تعذّر تأكيد العملية. راجع السجل قبل إعادة الإرسال بنفس المرجع.");
        void query.refetch();
      }
    } finally { lock.current = false; setBusy(false); }
  };
  return <AppCard style={{ gap: spacing.md }} variant="elevated">
    <AppButton variant="secondary" disabled={busy} title={open ? "إغلاق المحفظة" : "محفظة التوكنات"}
      onPress={() => toggle(!open)} />
    {open ? <>
      {query.isFetching ? <AppText>جارٍ تحديث الرصيد…</AppText> : null}
      {!w && !query.isFetching ? <AppText>المحفظة غير متاحة حاليًا.</AppText> : null}
      {w ? <>
        <AppText variant="h2" weight="bold">{w.available.toLocaleString("ar")} توكن متاح</AppText>
        <AppText>الرصيد {w.balance} · المحجوز {w.reserved}</AppText>
        {page === 1 && !w.claimed ? <AppButton disabled={busy || query.isFetching}
          title={"استلام رصيد الترحيب · " + w.welcome} onPress={() => void submit(true)} /> : null}
        {page === 1 && w.packages.length > 0 ? <>
          <AppText variant="title" weight="bold">شحن عبر شام كاش</AppText>
          <AppText weight="bold">١. اختر الباقة</AppText>
          {w.packages.map(o => <AppButton key={o.quote} disabled={busy}
            title={o.tokens + " توكن · " + o.amount + " " + currencyLabel(o.currency)}
            accessibilityState={{ selected: o.quote === quote }}
            variant={o.quote === quote ? "primary" : "secondary"}
            onPress={() => {
              if (o.quote === quote) return;
              select(o.quote);
              attach(undefined);
              enter("");
              show("");
            }} />)}
          {offer ? <>
            <AppText weight="bold">٢. طريقة الدفع · شام كاش</AppText>
            <AppText weight="bold">٣. حوّل المبلغ</AppText>
            {w.sham_cash_account === SHAM_CASH_ACCOUNT ? (
              <ShamCashTransfer amount={offer.amount} currency={currencyLabel(offer.currency)} />
            ) : <AppText selectable>{w.instructions}</AppText>}
            <AppText weight="bold">٤. أرفق الإيصال وأدخل مرجع التحويل</AppText>
            <AppText variant="caption">أرفق صورة JPEG أو PNG حتى ٣ ميغابايت. يُضاف الرصيد بعد المراجعة.</AppText>
            <AppButton disabled={busy} title={file ? "تغيير صورة الإيصال" : "اختيار صورة الإيصال"}
              variant="secondary" onPress={() => void choose()} />
            {file ? <AppText variant="caption">{file.name}</AppText> : null}
            <AppTextInput label="مرجع التحويل (مطلوب)" inputDirection="ltr" autoCapitalize="characters"
              maxLength={90} disabled={busy} value={reference} onChangeText={enter}
              error={reference && !validRef(reference) ? "أدخل ٤ إلى ٦٤ حرفًا إنجليزيًا أو رقمًا." : undefined} />
            <AppButton disabled={busy || !file || !validRef(reference) || query.isFetching}
              title="إرسال للمراجعة" onPress={() => void submit(false)} />
          </> : null}
        </> : page === 1 ? <AppText>الشحن غير متاح حاليًا.</AppText> : null}
        <AppText weight="bold">طلبات الشحن</AppText>
        {!w.payments.length ? <AppText>لا توجد طلبات في هذه الصفحة.</AppText> : null}
        {w.payments.map(p => <AppText key={p.id} selectable>{p.reference} · {p.tokens} توكن · {states[p.status]}
          {p.status === "rejected" ? " · " + p.reason : ""}</AppText>)}
        <AppText weight="bold">حركة الرصيد</AppText>
        {!w.entries.length ? <AppText>لا توجد حركات في هذه الصفحة.</AppText> : null}
        {w.entries.map(e => <AppText key={e.id}>{kinds[e.kind]} · {e.delta} · {new Date(e.created).toLocaleString("ar")}</AppText>)}
        {w.more ? <AppButton disabled={busy} variant="ghost" title="السجل الأقدم" onPress={() => changePage(page+1)} /> : null}
      </> : null}
      {page > 1 ? <AppButton variant="ghost" title="الأحدث" onPress={() => changePage(1)} /> : null}
      {notice ? <AppText accessibilityRole="alert">{notice}</AppText> : null}
      <AppButton variant="ghost" disabled={busy || query.isFetching} title="تحديث المحفظة" onPress={() => void query.refetch()} />
    </> : null}
  </AppCard>;
}
