import { ui, uiLocale } from "../../../config/language";
import React, { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { spacing } from "../../../theme";
import { checkedReceipt, type Payment, checkedWallet, currencyLabel, validRef, type Wallet } from "../wallet";
import { SHAM_CASH_ACCOUNT, ShamCashTransfer } from "./ShamCashTransfer";

const kinds = { welcome: "ترحيب", plan: "رصيد الخطة", cash: "شحن شام كاش", usage: "استهلاك" };
const states = { pending: "قيد المراجعة", rejected: "مرفوض", credited: "تمت الموافقة وإضافة الرصيد" };
export function WalletCard({ expanded = false, support }: { expanded?: boolean; support?: () => void } = {}) {
  const id = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  const session = getSessionGeneration();
  return id ? <Panel key={id + "/" + session} owner={id} session={session} expanded={expanded} support={support} /> : null;
}

function Panel({ owner, session, expanded, support }: { owner: number; session: number; expanded: boolean; support?: () => void }) {
  const client = useQueryClient();
  const [uncertain, setUncertain] = useState(false);
  const [open, toggle] = useState(expanded);
  const [page, changePage] = useState(1);
  const [legacyQuote, select] = useState("");
  const [reference, enter] = useState("");
  const [attachment, attach] = useState<{ file: DocumentPicker.DocumentPickerAsset; checkout: string }>();
  const [notice, show] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const current = () => getSessionGeneration() === session && useAuthStore.getState().user?.id === owner
    && useAuthStore.getState().isAuthenticated;
  const query = useQuery({
    queryKey: ["wallet", owner, session, page], enabled: open, retry: false, gcTime: 0,
    queryFn: async () => {
      const result = await apiClient.get(apiRoutes.subscriptions.wallet, { params: { page } });
      if (!current()) throw new Error("Session changed");
      return checkedWallet(unwrapEnvelope<Wallet>(result.data));
    },
  });
  const w = query.isSuccess ? query.data : undefined;
  const draft = w?.checkout;
  const quote = draft === undefined ? legacyQuote : draft?.state === "open" ? draft.quote : "";
  // A refresh can replace an open checkout from another device.
  const checkoutKey = draft?.reference ?? quote;
  const file = attachment?.checkout === checkoutKey ? attachment.file : undefined;
  const changeCheckout = async (data: {action: "start"; quote: string} | {action: "cancel"; reference: string}) => {
    if (!current() || lock.current || query.isFetching || !w || page !== 1) return;
    lock.current = true;
    setBusy(true);
    show("");
    try {
      await apiClient.post(apiRoutes.subscriptions.checkout, data);
      if (!current()) return;
      attach(undefined);
      enter("");
      setUncertain(false);
    } catch {
      if (current()) show("تعذر تأكيد تغيير الطلب. حدّث المحفظة.");
    } finally {
      if (current()) await query.refetch();
      lock.current = false;
      setBusy(false);
    }
  };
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
      attach({ file: item, checkout: checkoutKey });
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
        await apiClient.post(apiRoutes.subscriptions.wallet, {});
      } else {
        if (!offer || !file || !validRef(reference)) return;
        const body = new FormData();
        if (draft?.state === "open") body.append("checkout", draft.reference);
        body.append("quote", offer.quote);
        body.append("reference", reference);
        body.append("receipt", { uri: file.uri, name: "receipt." + (file.mimeType === "image/png" ? "png" : "jpg"),
          type: file.mimeType } as unknown as Blob);
        const result = await apiClient.post(apiRoutes.subscriptions.receipts, body, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (current()) {
          const payment = checkedReceipt(unwrapEnvelope<Payment>(result.data), offer, reference);
          setUncertain(false);
          attach(undefined);
          enter("");
          select("");
          show(payment.status === "pending" ? "وصل طلبك وهو قيد المراجعة. سيُضاف الرصيد فور الموافقة." : states[payment.status]);
        }
      }
      if (current()) {
        await query.refetch();
        if (current()) void client.invalidateQueries({ queryKey: ["wallet", "balance", owner, session] });
      }
    } catch {
      if (current()) {
        setUncertain(!claim);
        show("تعذّر تأكيد العملية. راجع السجل قبل إعادة الإرسال بنفس المرجع.");
        void query.refetch();
      }
    } finally { lock.current = false; setBusy(false); }
  };
  return <AppCard style={{ gap: spacing.md }} variant="elevated">
    <AppButton variant="secondary" disabled={busy} title={open ? ui("إغلاق المحفظة") : ui("محفظة التوكنات")}
      onPress={() => toggle(!open)} />
    {open ? <>
      {!offer && notice ? <AppText accessibilityRole="alert" accessibilityLiveRegion="polite">{ui(notice)}</AppText> : null}
      {query.isFetching ? <AppText>{ui("جارٍ تحديث الرصيد…")}</AppText> : null}
      {!w && !query.isFetching ? <AppText>{ui("المحفظة غير متاحة حاليًا.")}</AppText> : null}
      {w ? <>
        <AppText color="text.muted">{ui("الرصيد المتاح")}</AppText>
        <AppText color="brand.primary" variant="h2" weight="bold">{w.available.toLocaleString(uiLocale())} {ui("توكن متاح")}</AppText>
        <AppText>{ui("الرصيد")} {w.balance} · {ui("المحجوز")} {w.reserved}</AppText>
        {page === 1 && !w.claimed ? <AppButton disabled={busy || query.isFetching}
          title={ui("استلام رصيد الترحيب") + " · " + w.welcome} onPress={() => void submit(true)} /> : null}
        {page === 1 && draft && <AppCard variant="muted" style={{ gap: spacing.sm }}>
          <AppText weight="bold" accessibilityLiveRegion="polite">
            {ui(draft.state === "cancelled" ? "طلب ملغى" : draft.state === "expired" ? "انتهت صلاحية العرض" : "طلب دفع مفتوح")}
          </AppText>
          <AppText selectable>{draft.package} · {draft.reference}</AppText>
          {draft.state === "open" ? <AppButton variant="outline" disabled={busy || uncertain || query.isFetching}
            title={ui("إلغاء الطلب قبل التحويل")} onPress={() => void changeCheckout({action: "cancel", reference: draft.reference})} /> :
            <AppText>{ui("لا تحوّل المبلغ لهذا الطلب. اختر باقة لإنشاء طلب جديد.")}</AppText>}
        </AppCard>}
        {page === 1 && w.packages.length > 0 ? <>
          <AppText variant="title" weight="bold">{ui("الباقات المتاحة")}</AppText>
          <AppText weight="bold">{ui("١. اختر الباقة")}</AppText>
          {w.packages.map(o => <AppButton key={o.quote} disabled={busy || query.isFetching || draft?.state === "open"}
            title={o.tokens + " " + ui("توكن") + " · " + o.amount + " " + currencyLabel(o.currency)}
            accessibilityState={{ selected: o.quote === quote }}
            variant={o.quote === quote ? "primary" : "secondary"}
            onPress={() => {
              if (o.quote === quote) return;
              if (draft !== undefined) {
                void changeCheckout({action: "start", quote: o.quote});
                return;
              }
              setUncertain(false);
              select(o.quote);
              attach(undefined);
              enter("");
              show("");
            }} />)}
          {offer ? <AppCard variant="muted" style={{ gap: spacing.md }}>
            <AppText weight="bold" variant="title">{ui("الدفع عبر شام كاش")}</AppText>
            <AppText weight="bold">{ui("٢. طريقة الدفع · شام كاش")}</AppText>
            <AppText weight="bold">{ui("٣. حوّل المبلغ")}</AppText>
            {w.sham_cash_account === SHAM_CASH_ACCOUNT ? (
              <ShamCashTransfer amount={offer.amount} currency={currencyLabel(offer.currency)} />
            ) : <AppText selectable>{w.instructions}</AppText>}
            <AppText weight="bold">{ui("٤. أرفق الإيصال وأدخل مرجع التحويل")}</AppText>
            <AppText variant="caption">{ui("أرفق صورة JPEG أو PNG حتى ٣ ميغابايت. يُضاف الرصيد بعد المراجعة.")}</AppText>
            <AppButton disabled={busy} title={file ? ui("تغيير صورة الإيصال") : ui("اختيار صورة الإيصال")}
              variant="secondary" onPress={() => void choose()} />
            {file ? <AppText variant="caption">{file.name}</AppText> : null}
            <AppTextInput label={ui("مرجع التحويل (مطلوب)")} inputDirection="ltr" autoCapitalize="characters"
              maxLength={90} disabled={busy} value={reference} onChangeText={value => { enter(value); setUncertain(false); show(""); }}
              error={reference && !validRef(reference) ? ui("أدخل ٤ إلى ٦٤ حرفًا إنجليزيًا أو رقمًا.") : undefined} />
            {notice ? <AppText accessibilityRole="alert" accessibilityLiveRegion="polite" color="semantic.error">{ui(notice)}</AppText> : null}
            <AppButton disabled={busy || !file || !validRef(reference) || query.isFetching}
              title={uncertain ? ui("إعادة المحاولة بنفس المرجع") : ui("إرسال للمراجعة")} onPress={() => void submit(false)} />
          </AppCard> : null}
        </> : page === 1 ? <AppText>{ui("الشحن غير متاح حاليًا.")}</AppText> : null}
        {support && <AppButton variant="outline" title={ui("متابعة طلب مع الدعم")} onPress={support} />}
        <AppText weight="bold">{ui("طلبات الشحن")}</AppText>
        {!w.payments.length ? <AppText>{ui("لا توجد طلبات في هذه الصفحة.")}</AppText> : null}
        {w.payments.map(p => (
          <AppCard variant="muted" key={p.id} style={{ gap: spacing.sm }}>
            <AppText weight="bold" color={p.status === "credited" ? "semantic.success" : p.status === "pending" ? "brand.primary" : "semantic.error"}>
              {ui(states[p.status])}
            </AppText>
            <AppText selectable>{ui("مرجع التحويل")} · {p.reference}</AppText>
            <AppText>{p.tokens} {ui("توكن")} · {p.amount} {currencyLabel(p.currency)}</AppText>
            {p.status === "rejected" && <AppText selectable>{ui("سبب الرفض")} · {p.reason}</AppText>}
            {p.status === "pending" && <AppText color="text.muted">{ui("سيُضاف الرصيد بعد اعتماد الإيصال.")}</AppText>}
          </AppCard>
        ))}
        {w.payments.some(p => p.status === "pending") && <AppButton variant="secondary" disabled={busy || query.isFetching}
          title={ui("تحديث حالة الدفع")} onPress={async () => {
            await query.refetch();
            if (current()) void client.invalidateQueries({ queryKey: ["wallet", "balance", owner, session] });
          }} />}
        <AppText weight="bold">{ui("حركة الرصيد")}</AppText>
        {!w.entries.length ? <AppText>{ui("لا توجد حركات في هذه الصفحة.")}</AppText> : null}
        {w.entries.map(e => <AppText key={e.id}>{ui(kinds[e.kind])} · {e.delta} · {new Date(e.created).toLocaleString(uiLocale())}</AppText>)}
        {w.more ? <AppButton disabled={busy} variant="ghost" title={ui("السجل الأقدم")} onPress={() => changePage(page+1)} /> : null}
      </> : null}
      {page > 1 ? <AppButton variant="ghost" title={ui("الأحدث")} onPress={() => changePage(1)} /> : null}

      <AppButton variant="ghost" disabled={busy || query.isFetching} title={ui("تحديث المحفظة")} onPress={() => void query.refetch()} />
    </> : null}
  </AppCard>;
}
