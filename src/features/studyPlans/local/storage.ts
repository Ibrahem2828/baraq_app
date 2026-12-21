import * as SecureStore from "expo-secure-store";
import { useAuthStore } from "../../../store/authStore";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { createArchive } from "./archive";

function identity() {
  const auth = useAuthStore.getState();
  return auth.isAuthenticated && auth.user?.id ? String(auth.user.id) : "";
}
export const archive = createArchive(SecureStore, identity, Date.now, getSessionGeneration);
useAuthStore.subscribe((state, previous) => {
  if (previous.isAuthenticated && (!state.isAuthenticated || state.user?.id !== previous.user?.id)) {
    void archive.purge().catch(() => undefined);
  }
});
