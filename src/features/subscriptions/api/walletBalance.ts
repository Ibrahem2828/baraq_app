import { useQuery } from "@tanstack/react-query";

import { apiRoutes } from "../../../config/apiRoutes";
import { apiClient } from "../../../services/api/apiClient";
import { unwrapEnvelope } from "../../../services/api/responseNormalizer";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { checkedWallet, type Wallet } from "../wallet";

const url = apiRoutes.subscriptions.wallet;

/**
 * The spendable token balance, for the header counter.
 *
 * The wallet is a server-side switch: where it is not configured the endpoint
 * answers 403, and the counter must then show nothing rather than a zero that
 * would read as "you have run out". `retry: false` keeps a disabled wallet
 * from costing a retry storm on every screen that mounts the header.
 */
export const useWalletBalanceQuery = () => {
  const id = useAuthStore(s => (s.isAuthenticated ? s.user?.id : undefined));
  const session = getSessionGeneration();

  return useQuery<number, Error>({
    queryKey: ["wallet", "balance", id, session],
    enabled: id !== undefined,
    retry: false,
    staleTime: 60_000,
    gcTime: 0,
    queryFn: async () => {
      const result = await apiClient.get(url, { params: { page: 1 } });
      const live =
        getSessionGeneration() === session && useAuthStore.getState().user?.id === id;
      if (!live) throw new Error("Session changed");
      return checkedWallet(unwrapEnvelope<Wallet>(result.data)).available;
    },
  });
};
