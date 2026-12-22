import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WalletCard } from "./WalletCard";

const mockPost = jest.fn();
const mockGet = jest.fn();
jest.mock("../../../services/api/apiClient", () => ({
  apiClient: { get: (...args: unknown[]) => mockGet(...args), post: (...args: unknown[]) => mockPost(...args) },
}));
jest.mock("../../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 1 }));
jest.mock("../../../config/api", () => ({ apiRoute: (s: string) => s }));
jest.mock("../../../store/authStore", () => ({
  useAuthStore: Object.assign(() => 3, {getState: () => ({user:{id:3}, isAuthenticated:true})}),
}));
jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn() }));
jest.mock("../../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppButton: rn.Button, AppCard: rn.View, AppText: rn.Text };
});
jest.mock("../../../components/forms", () => ({ AppTextInput: () => null }));
jest.mock("../../../theme", () => ({ spacing: { md: 8 } }));

test("welcome is explicit, guarded and never credited by an interrupted response", async () => {
  const client = new QueryClient({ defaultOptions: {queries: {retry:false, gcTime:Infinity}} });
  const wallet = { balance:0, available:0, reserved:0, claimed:false, welcome:45000,
    entries:[], packages:[], payments:[], more:false, instructions:"" };
  mockGet.mockResolvedValue({data: {success:true, data:wallet}});
  let fail!: (e:Error) => void;
  mockPost.mockImplementation(() => new Promise((_resolve,reject) => { fail=reject; }));
  const view = render(<QueryClientProvider client={client}><WalletCard /></QueryClientProvider>);
  fireEvent.press(screen.getByText("محفظة التوكنات"));
  const button = await screen.findByText(/استلام رصيد الترحيب/);
  expect(mockPost).not.toHaveBeenCalled();
  fireEvent.press(button);
  fireEvent.press(button);
  expect(mockPost).toHaveBeenCalledTimes(1);
  await act(async () => fail(new Error("lost")));
  await waitFor(() => expect(screen.getByText(/تعذّر تأكيد العملية/)).toBeTruthy());
  expect(screen.getByText(/استلام رصيد الترحيب/)).toBeTruthy();
  expect(mockGet).toHaveBeenCalledTimes(2);
  expect(mockPost).toHaveBeenCalledTimes(1);
  view.unmount();
  client.clear();
});
