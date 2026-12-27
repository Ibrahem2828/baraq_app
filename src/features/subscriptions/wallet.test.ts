import { checkedReceipt, checkedWallet, currencyLabel, validRef, type Wallet } from "./wallet";

const snapshot: Wallet = { balance: 0, available: 0, reserved: 0, welcome: 45000, claimed: false,
  entries: [], payments: [], packages: [], instructions: "", more: false };
const offer = (n: number) => ({ code: "p" + n, amount: n + ".00", currency: "SYP",
  tokens: n * 100, quote: String(n).repeat(64) });

test("zero and unavailable catalogue are valid, unknown balances fail closed", () => {
  expect(checkedWallet(snapshot)).toBe(snapshot);
  for (const balance of [-1, 0.1, NaN, Number.MAX_SAFE_INTEGER+1, 33]) {
    expect(() => checkedWallet({...snapshot, balance})).toThrow();
  }
  expect(() => checkedWallet({...snapshot, packages: [{} as never]})).toThrow();
});

test("one to three active packages are accepted, never four", () => {
  for (const count of [1, 2, 3]) {
    const packages = [1, 2, 3].slice(0, count).map(offer);
    expect(checkedWallet({ ...snapshot, packages, instructions: "تعليمات" }).packages).toHaveLength(count);
  }
  expect(() => checkedWallet({ ...snapshot, packages: [1, 2, 3, 4].map(offer), instructions: "تعليمات" })).toThrow();
  expect(currencyLabel("SYP")).toBe("ل.س جديدة");
  expect(currencyLabel("USD")).toBe("USD");
});
test("accepts positive plan credits and rejects negative plan entries", () => {
  const planEntry = { id: 5, kind: "plan" as const, delta: 300, created: "" };
  expect(checkedWallet({ ...snapshot, entries: [planEntry] }).entries).toHaveLength(1);
  expect(() => checkedWallet({ ...snapshot, entries: [{ ...planEntry, delta: -30 }] })).toThrow("Invalid wallet");
});
test("invalid references, inconsistent approvals and reversed debits", () => {
  expect(validRef("AB-12")).toBe(true);
  for (const ref of ["--","   ","A","ABC/123","0".repeat(65)]) expect(validRef(ref)).toBe(false);
  expect(() => checkedWallet({...snapshot, entries:[{id:1,kind:"usage",delta:5,created:""}]})).toThrow();
  expect(() => checkedWallet({...snapshot, payments:[{status:"pending",approved:true} as never]})).toThrow();
});

test("a receipt must match the server quote, reference and credit flag", () => {
  const payment = { id: "7", reference: "AB12", tokens: 100, currency: "SYP", amount: "1.00",
    package: "p1", status: "pending" as const, approved: false, reason: "" };
  expect(checkedReceipt(payment, offer(1), "ab-12")).toEqual(payment);
  expect(checkedReceipt({ ...payment, status: "credited", approved: true }, offer(1), "AB12").approved).toBe(true);
  expect(checkedReceipt({ ...payment, status: "rejected", reason: "invalid" }, offer(1), "AB12").approved).toBe(false);
  for (const patch of [{ approved: true }, { status: "credited" }, { tokens: 200 }, { reference: "AB13" }, { status: "unknown" }]) {
    expect(() => checkedReceipt({ ...payment, ...patch } as typeof payment, offer(1), "AB12")).toThrow();
  }
});

test("closed checkouts cannot authorize transfers and open quotes must match", () => {
  const checkout = { reference: "00112233-0000-0000-0000-000000000001", package: "p1", quote: offer(1).quote };
  for (const state of ["expired", "cancelled"] as const) {
    expect(checkedWallet({ ...snapshot, checkout: { ...checkout, state } }).balance).toBe(0);
  }
  expect(() => checkedWallet({ ...snapshot, checkout: { ...checkout, state: "open" } })).toThrow();
});
