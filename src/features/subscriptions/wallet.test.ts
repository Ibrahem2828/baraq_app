import { checkedWallet, currencyLabel, validRef, type Wallet } from "./wallet";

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
test("invalid references, inconsistent approvals and reversed debits", () => {
  expect(validRef("AB-12")).toBe(true);
  for (const ref of ["--","   ","A","ABC/123","0".repeat(65)]) expect(validRef(ref)).toBe(false);
  expect(() => checkedWallet({...snapshot, entries:[{id:1,kind:"usage",delta:5,created:""}]})).toThrow();
  expect(() => checkedWallet({...snapshot, payments:[{status:"pending",approved:true} as never]})).toThrow();
});
