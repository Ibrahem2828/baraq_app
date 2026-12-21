import { checkedWallet, validRef, type Wallet } from "./wallet";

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
