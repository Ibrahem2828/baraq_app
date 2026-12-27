export type Offer = { code: string; amount: string; currency: string; tokens: number; quote: string };
export type Payment = {
  id: string; package: string; reference: string; tokens: number; amount: string; currency: string;
  status: "pending" | "credited" | "rejected"; approved: boolean; reason: string;
};
export type Checkout = { reference: string; quote: string; package: string; state: "open" | "expired" | "cancelled" };
export type Wallet = {
  checkout?: Checkout | null;
  balance: number; available: number; reserved: number; welcome: number; claimed: boolean;
  instructions: string; sham_cash_account?: string; packages: Offer[]; payments: Payment[]; more: boolean;
  entries: {id: number; kind: "welcome" | "usage" | "cash" | "plan"; delta: number; created: string}[];
};

export const validRef = (ref: string) => /^[A-Za-z0-9 -]{1,90}$/.test(ref) &&
  /^[A-Za-z0-9]{4,64}$/.test(ref.replace(/[ -]/g, ""));
export const currencyLabel = (code: string) => (code === "SYP" ? "ل.س جديدة" : code);

function validPayment(p: Payment) {
  return !!p && typeof p.id === "string" && !!p.id && typeof p.package === "string" && !!p.package &&
    typeof p.reference === "string" && validRef(p.reference) && typeof p.reason === "string" &&
    typeof p.amount === "string" && /^\d+\.\d{2}$/.test(p.amount) && Number(p.amount) > 0 &&
    typeof p.currency === "string" && /^[A-Z]{3}$/.test(p.currency) &&
    Number.isSafeInteger(p.tokens) && p.tokens > 0 &&
    ["credited", "pending", "rejected"].includes(p.status) && (p.status === "credited") === p.approved;
}

export function checkedReceipt(p: Payment, offer: Offer, reference: string) {
  if (!validPayment(p) || p.reference !== reference.replace(/[ -]/g, "").toUpperCase() ||
      p.package !== offer.code || p.tokens !== offer.tokens || p.amount !== offer.amount || p.currency !== offer.currency) {
    throw new Error("Unconfirmed receipt");
  }
  return p;
}

export function checkedWallet(w: Wallet): Wallet {
  const draft = w.checkout;
  if (draft !== undefined && draft !== null && (
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(draft.reference) ||
    !/^[a-f0-9]{64}$/.test(draft.quote) || !draft.package || typeof draft.package !== "string" ||
    !["open", "expired", "cancelled"].includes(draft.state) ||
    (draft.state === "open" && !w.packages?.some(o => o.quote === draft.quote && o.code === draft.package))
  )) throw new Error("Invalid checkout");
  const valid = [w.balance, w.available, w.reserved, w.welcome].every(n => Number.isSafeInteger(n) && n >= 0);
  const hasAccount = typeof w.sham_cash_account === "string" && w.sham_cash_account.trim().length > 0;
  if (!valid || w.balance - w.reserved !== w.available || typeof w.claimed !== "boolean" ||
      !Array.isArray(w.packages) || w.packages.length > 3 ||
      new Set(w.packages.map(o => o.quote)).size !== w.packages.length ||
      w.packages.some(o => !/^\d+\.\d{2}$/.test(o.amount) || Number(o.amount) <= 0 ||
        !/^[A-Z]{3}$/.test(o.currency) || !Number.isSafeInteger(o.tokens) || o.tokens <= 0 ||
        !/^[a-f0-9]{64}$/.test(o.quote)) ||
      (w.packages.length && !w.instructions.trim() && !hasAccount) || !Array.isArray(w.payments) ||
      w.payments.some(p => !validPayment(p)) ||
      !Array.isArray(w.entries) || w.entries.some(e => !["welcome","cash","plan","usage"].includes(e.kind) ||
        !Number.isSafeInteger(e.delta) || !e.delta || (e.kind === "usage") !== (e.delta < 0))) {
    throw new Error("Invalid wallet");
  }
  return w;
}
