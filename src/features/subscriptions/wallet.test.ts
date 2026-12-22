import { checkedWallet, currencyLabel, isPaymentLink, validRef, type Offer, type Wallet } from "./wallet";

const snapshot: Wallet = { balance: 0, available: 0, reserved: 0, welcome: 45000, claimed: false,
  entries: [], payments: [], packages: [], instructions: "", more: false };
test("zero and unavailable catalogue are valid, unknown balances fail closed", () => {
  expect(checkedWallet(snapshot)).toBe(snapshot);
  for (const balance of [-1, 0.1, NaN, Number.MAX_SAFE_INTEGER+1, 33]) {
    expect(() => checkedWallet({...snapshot, balance})).toThrow();
  }
  expect(() => checkedWallet({...snapshot, packages: [{} as never]})).toThrow();
});
test("invalid references, inconsistent approvals and reversed debits", () => {
  expect(validRef("AB-12")).toBe(true);
  for (const ref of ["--","   ","A","ABC/123","0".repeat(65)]) expect(validRef(ref)).toBe(false);
  expect(() => checkedWallet({...snapshot, entries:[{id:1,kind:"usage",delta:5,created:""}]})).toThrow();
  expect(() => checkedWallet({...snapshot, payments:[{status:"pending",approved:true} as never]})).toThrow();
});

const offer = (n: number, over: Partial<Offer> = {}): Offer => ({
  code: "p" + n, name_ar: "باقة " + n, name_en: "Pack " + n, amount: n + ".00", currency: "SYP", tokens: n * 100,
  features_ar: [], features_en: [], featured: false, quote: String(n).repeat(64), ...over,
});
const pay = { link: "https://pay.example.test/a", instructions: "حوّل" };
test("one to three cards are fine, more or none-with-somewhere-to-pay are not", () => {
  const withCards = (packages: Offer[], extra: Partial<Wallet> = {}) =>
    ({ ...snapshot, packages, payment: pay, instructions: "حوّل", ...extra });
  expect(checkedWallet(withCards([offer(1)])).packages).toHaveLength(1);
  expect(checkedWallet(withCards([offer(1), offer(2), offer(3)])).packages).toHaveLength(3);
  expect(() => checkedWallet(withCards([offer(1), offer(2), offer(3), offer(4)]))).toThrow();
  expect(() => checkedWallet(withCards([offer(1, { featured: true }), offer(2, { featured: true })]))).toThrow();
});
test("something on sale needs somewhere to pay, and only a web address may be the link", () => {
  const sale = { ...snapshot, packages: [offer(1)] };
  expect(() => checkedWallet({ ...sale, instructions: "", payment: { link: "", instructions: " " } })).toThrow();
  expect(checkedWallet({ ...sale, payment: { link: "https://pay.example.test", instructions: "" } })).toBeTruthy();
  expect(checkedWallet({ ...sale, instructions: "حوّل" })).toBeTruthy(); // older backend, no payment block
  expect(() => checkedWallet({ ...sale, payment: { link: "javascript:alert(1)", instructions: "x" } })).toThrow();
  for (const bad of ["intent://x", "ftp://x.test", "pay.example.test"]) expect(isPaymentLink(bad)).toBe(false);
  expect(isPaymentLink("")).toBe(true);
});
test("new Syrian pounds get their own label", () => {
  expect(currencyLabel("SYP")).toBe("ل.س جديدة");
  expect(currencyLabel("USD")).toBe("USD");
});
