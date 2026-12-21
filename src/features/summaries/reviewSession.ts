import { useSyncExternalStore } from "react";
import { useAuthStore } from "../../store/authStore";
import { getSessionGeneration } from "../../services/auth/sessionCleanup";

type Mark = "known" | "difficult";
type Item = { summaryId: number; jobId?: string; front: string; back: string; mark: Mark };
let items: Item[] = [];
let owner = "";
const listeners = new Set<() => void>();
const empty: Item[] = [];
function publish(next: Item[]) {
  items = next;
  listeners.forEach(listener => listener());
}
function identity() {
  const auth = useAuthStore.getState();
  return auth.isAuthenticated && auth.user?.id ? auth.user.id + "/" + getSessionGeneration() : "";
}
useAuthStore.subscribe(() => {
  if (owner && owner !== identity()) { owner = ""; publish([]); }
});
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function visible() {
  return owner && owner === identity() ? items : empty;
}
export function useReviewSession() {
  const current = identity();
  const saved = useSyncExternalStore(subscribe, visible);
  const mark = (item: Item) => {
    if (!current || current !== identity()) return;
    const rest = visible().filter(entry => entry.summaryId !== item.summaryId || entry.front !== item.front);
    owner = current;
    publish([item, ...rest].slice(0, 500));
  };
  return { saved, mark };
}
