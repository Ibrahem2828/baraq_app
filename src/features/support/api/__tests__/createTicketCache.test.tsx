import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";

import { supportQueryKeys, useCreateSupportTicketMutation } from "../supportQueries";

const mockCreate = jest.fn();

jest.mock("../supportApi", () => ({
  ...jest.requireActual("../supportApi"),
  createSupportTicketApi: (...args: unknown[]) => mockCreate(...args),
}));

// Legacy create responses omitted status/messages; caching that partial object
// made SupportTicketDetailsScreen crash on ticket.messages.map.
const partialCreateResponse = {
  id: 7,
  subject: "Cannot upload",
  category: "technical",
  priority: "normal",
  metadata: {},
};

it("does not seed the ticket detail cache with a create response lacking messages", async () => {
  mockCreate.mockResolvedValue(partialCreateResponse);
  const client = new QueryClient({
    defaultOptions: { queries: { gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useCreateSupportTicketMutation(), { wrapper });

  await act(async () => {
    await result.current.mutateAsync({
      subject: "Cannot upload",
      category: "technical",
      message: "The upload button does nothing.",
    });
  });

  expect(client.getQueryData(supportQueryKeys.ticket(7))).toBeUndefined();
  client.clear();
});
