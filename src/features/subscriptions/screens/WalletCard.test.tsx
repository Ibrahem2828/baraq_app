import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import { WalletCard } from "./WalletCard";
import { SHAM_CASH_ACCOUNT } from "./ShamCashTransfer";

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
jest.mock("../../../components/forms", () => {
  const { TextInput } = jest.requireActual("react-native");
  return {
    AppTextInput: ({ label, ...props }: { label: string }) => (
      <TextInput accessibilityLabel={label} {...props} />
    ),
  };
});
jest.mock("../../../theme", () => ({ spacing: { md: 8 } }));
afterEach(() => jest.restoreAllMocks());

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

test("sham cash shows the selected amount and sends the receipt for review", async () => {
  const append = jest.spyOn(FormData.prototype, "append");
  mockPost.mockReset();
  mockPost.mockResolvedValue({ data: { success: true, data: {
    id: "12", reference: "ABC123", tokens: 200, amount: "2.00", currency: "USD", package: "p2",
    status: "pending", approved: false, reason: "",
  } } });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const packages = [1, 2, 3].map(n => ({
    code: "p" + n, amount: n + ".00", currency: "USD", tokens: n * 100,
    quote: String(n).repeat(64),
  }));
  mockGet.mockResolvedValue({ data: { success: true, data: {
    balance: 0, available: 0, reserved: 0, claimed: true, welcome: 45000,
    entries: [], packages, payments: [], more: false,
    instructions: "تحويل تجريبي", sham_cash_account: SHAM_CASH_ACCOUNT,
  } } });
  jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
    canceled: false,
    assets: [{ name: "proof.png", mimeType: "image/png", uri: "file:///proof.png", size: 200, lastModified: 0 }],
  });
  const view = render(<QueryClientProvider client={client}><WalletCard /></QueryClientProvider>);
  fireEvent.press(screen.getByText("محفظة التوكنات"));
  fireEvent.press(await screen.findByText("200 توكن · 2.00 USD"));
  expect(screen.getByText(/حوّل.*2\.00 USD/)).toBeTruthy();
  expect(screen.getByText(SHAM_CASH_ACCOUNT)).toBeTruthy();
  expect(screen.getByRole("button", { name: "إرسال للمراجعة" })).toBeDisabled();
  fireEvent.press(screen.getByText("اختيار صورة الإيصال"));
  await screen.findByText("proof.png");
  fireEvent.changeText(screen.getByLabelText("مرجع التحويل (مطلوب)"), "ABC123");
  fireEvent.press(screen.getByText("إرسال للمراجعة"));
  expect(await screen.findByText(/وصل طلبك وهو قيد المراجعة/)).toBeTruthy();
  expect(mockPost).toHaveBeenCalledWith(
    "subscriptions/wallet/receipts/", expect.any(FormData),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  expect(append).toHaveBeenCalledWith("quote", packages[1].quote);
  expect(append).toHaveBeenCalledWith("reference", "ABC123");
  expect(append).toHaveBeenCalledWith("receipt", {
    uri: "file:///proof.png", name: "receipt.png", type: "image/png",
  });
  view.unmount();
  client.clear();
});
