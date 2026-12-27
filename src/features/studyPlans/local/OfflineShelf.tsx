import { ui, uiLocale } from "../../../config/language";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { useIsFocused, useNavigation, type NavigationProp } from "@react-navigation/native";
import { useNetInfo } from "@react-native-community/netinfo";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { useAuthStore } from "../../../store/authStore";
import { spacing } from "../../../theme";
import { StudyDeck } from "../../summaries/StudyDeck";
import type { Entry, Saved } from "./archive";
import { archive } from "./storage";

export function useRemoveDeniedCopy(id: number, status?: number) {
  useEffect(() => {
    if (status === 403 || status === 404) void archive.remove("cards", id).catch(() => undefined);
  }, [id, status]);
}

export function SaveOffline({ data }: { data: Saved }) {
  const [state, set] = useState("");
  const busy = useRef(false);
  const save = async () => {
    if (busy.current) return;
    busy.current = true;
    set("");
    try { await archive.save(data); set("تم حفظ نسخة محلية لمدة يوم واحد."); }
    catch { set("تعذر الحفظ. تحقّق من المساحة أو احذف نسخة قديمة."); }
    finally { busy.current = false; }
  };
  return <View style={{ gap: spacing.xs }}>
    <AppButton title={ui("حفظ للمراجعة دون اتصال")} variant="secondary" onPress={() => void save()} />
    <AppText variant="caption" accessibilityLiveRegion="polite">{state || ui("نسخة خاصة للحساب، تُستبدل عند الحفظ مجددًا.")}</AppText>
  </View>;
}

export function OfflineShelf() {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  const owner = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  const focused = useIsFocused();
  const [open, toggle] = useState(false);
  const [snapshot, setSnapshot] = useState<{ owner?: number; rows: Entry[] }>({ rows: [] });
  const rows = snapshot.owner === owner ? snapshot.rows : [];
  const ticket = useRef(0);
  const [selected, select] = useState("");
  const [error, setError] = useState(false);
  const net = useNetInfo();
  const connected = net.isConnected === true && net.isInternetReachable !== false;
  const invalidate = useCallback(() => { ticket.current++; }, []);
  const refresh = useCallback(async () => {
    const id = ++ticket.current;
    if (AppState.currentState !== "active") return;
    try {
      const data = await archive.list();
      if (ticket.current === id && useAuthStore.getState().user?.id === owner) { setSnapshot({ owner, rows: data }); setError(false); }
    } catch { if (ticket.current === id) { setSnapshot({ rows: [] }); setError(true); } }
  }, [owner]);
  useEffect(() => {
    ticket.current++; setSnapshot({ rows: [] });
    select("");
    if (!owner || !focused || !open) return;
    void refresh();
    const sub = AppState.addEventListener("change", state => {
      if (state === "active") void refresh();
      else { ticket.current++; setSnapshot({ rows: [] }); select(""); }
    });
    const timer = setInterval(() => void refresh(), 60000);
    return () => { invalidate(); sub.remove(); clearInterval(timer); };
  }, [owner, focused, open, refresh, connected, invalidate]);
  if (!owner || !focused) return null;
  return <AppCard style={{ gap: spacing.md }}>
    <AppButton variant="secondary" title={open ? ui("إغلاق المحفوظات") : ui("خططي وبطاقاتي دون اتصال")} onPress={() => toggle(!open)} />
    {open ? <>
      <AppText variant="caption">{ui("نسخ للقراءة فقط. افتح الأصل عند الاتصال لمراجعة التغييرات وحفظ النسخة الأحدث.")}</AppText>
      {error ? <AppText accessibilityRole="alert">{ui("تعذّرت قراءة المحفوظات أو تعديلها.")}</AppText> :
        !rows.length ? <AppText>{ui("لا توجد نسخ محلية صالحة.")}</AppText> : null}
      {rows.map(entry => {
        const id = entry.kind + entry.id;
        return <View key={id} style={{ gap: spacing.sm }}>
          <AppButton variant="ghost" title={(entry.kind === "plan" ? ui("خطة · ") : ui("بطاقات · ")) + entry.title}
            onPress={() => select(selected === id ? "" : id)} />
          {selected === id ? <>
            <AppText variant="caption">{new Date(entry.saved).toLocaleString(uiLocale())}</AppText>
            {entry.kind === "cards" ? <StudyDeck cards={entry.cards} summaryId={entry.id} /> :
              entry.tasks.map((task, i) => <AppText key={i}>{task.date} · {task.title} · {task.minutes}{" "}{ui("د")}{" "}{task.done ? "✓" : ""}</AppText>)}
            {connected ? <AppButton title={ui("فتح الأصل")} onPress={() => entry.kind === "cards"
              ? navigateTo(navigation, "SummaryDetails", { summaryId: entry.id })
              : navigateTo(navigation, "StudyPlanDetails", { planId: entry.id })} /> : null}
            <AppButton variant="ghost" title={ui("حذف النسخة المحلية")} onPress={() => {
              void archive.remove(entry.kind, entry.id).then(refresh).catch(() => setError(true));
            }} />
          </> : null}
        </View>;
      })}
    </> : null}
  </AppCard>;
}
