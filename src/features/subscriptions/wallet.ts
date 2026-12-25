export type Offer = { code: string; amount: string; currency: string; tokens: number; quote: string };
export type Payment = {
  id: string; reference: string; tokens: number; amount: string; currency: string;
  status: "pending" | "credited" | "rejected"; approved: boolean; reason: string;
};
export type Wallet = {
  balance: number; available: number; reserved: number; welcome: number; claimed: boolean;
  instructions: string; sham_cash_account?: string; packages: Offer[]; payments: Payment[]; more: boolean;
  entries: {id: number; kind: "welcome" | "usage" | "cash"; delta: number; created: string}[];
};

export const validRef = (ref: string) => /^[A-Za-z0-9 -]{1,90}$/.test(ref) &&
  /^[A-Za-z0-9]{4,64}$/.test(ref.replace(/[ -]/g, ""));
export const currencyLabel = (code: string) => (code === "SYP" ? "ل.س جديدة" : code);

export function checkedWallet(w: Wallet): Wallet {
  const valid = [w.balance, w.available, w.reserved, w.welcome].every(n => Number.isSafeInteger(n) && n >= 0);
  const hasAccount = typeof w.sham_cash_account === "string" && w.sham_cash_account.trim().length > 0;
  if (!valid || w.balance - w.reserved !== w.available || typeof w.claimed !== "boolean" ||
      !Array.isArray(w.packages) || w.packages.length > 3 ||
      new Set(w.packages.map(o => o.quote)).size !== w.packages.length ||
      w.packages.some(o => !/^\d+\.\d{2}$/.test(o.amount) || Number(o.amount) <= 0 ||
        !/^[A-Z]{3}$/.test(o.currency) || !Number.isSafeInteger(o.tokens) || o.tokens <= 0 ||
        !/^[a-f0-9]{64}$/.test(o.quote)) ||
      (w.packages.length && !w.instructions.trim() && !hasAccount) || !Array.isArray(w.payments) ||
      w.payments.some(p => !["credited","pending","rejected"].includes(p.status) ||
        (p.status === "credited") !== p.approved || !Number.isSafeInteger(p.tokens) || !validRef(p.reference)) ||
      !Array.isArray(w.entries) || w.entries.some(e => !["welcome","cash","usage"].includes(e.kind) ||
        !Number.isSafeInteger(e.delta) || !e.delta || (e.kind === "usage") !== (e.delta < 0))) {
    throw new Error("Invalid wallet");
  }
  return w;
}
