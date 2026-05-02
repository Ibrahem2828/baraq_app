import { QueryClient } from "@tanstack/react-query";

import { APP_DEFAULTS } from "../config/constants";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: APP_DEFAULTS.queryStaleTimeMs,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
