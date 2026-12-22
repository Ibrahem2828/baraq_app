export type Offer = {
  code: string; name_ar: string; name_en: string; amount: string; currency: string; tokens: number;
  features_ar: string[]; features_en: string[]; featured: boolean; quote: string;
};
/** Where to pay: the Sham Cash account link and the steps beside it. */
export type PaymentDetails = { link: string; instructions: string };
export type Payment = {
  id: string; reference: string; tokens: number; amount: string; currency: string;
  status: "pending" | "credited" | "rejected"; approved: boolean; reason: string;
};
export type Wallet = {
  balance: number; available: number; reserved: number; welcome: number; claimed: boolean;
  instructions: string; payment?: PaymentDetails; packages: Offer[]; payments: Payment[]; more: boolean;
  entries: {id: number; kind: "welcome" | "usage" | "cash"; delta: number; created: string}[];
};

export const validRef = (ref: string) => /^[A-Za-z0-9 -]{1,90}$/.test(ref) &&
  /^[A-Za-z0-9]{4,64}$/.test(ref.replace(/[ -]/g, ""));

/** Empty, or an http(s) address: it becomes a tappable link, so no other scheme may through. */
export function isPaymentLink(link: string): boolean {
  return link === "" || /^https?:\/\/\S+$/i.test(link);
}

/** The label shown beside a price. New Syrian pounds are the product's currency. */
export const currencyLabel = (code: string) => (code === "SYP" ? "ل.س جديدة" : code);

export function checkedWallet(w: Wallet): Wallet {
  // An older backend sends only `instructions`; read the new block when it is there.
  const link = w.payment?.link ?? "";
  const words = w.payment?.instructions ?? w.instructions ?? "";
  const valid = [w.balance, w.available, w.reserved, w.welcome].every(n => Number.isSafeInteger(n) && n >= 0);
  if (!valid || w.balance - w.reserved !== w.available || typeof w.claimed !== "boolean" ||
      !Array.isArray(w.packages) || w.packages.length > 3 ||
      new Set(w.packages.map(o => o.quote)).size !== w.packages.length ||
      w.packages.some(o => !/^\d+\.\d{2}$/.test(o.amount) || Number(o.amount) <= 0 ||
        !/^[A-Z]{3}$/.test(o.currency) || !Number.isSafeInteger(o.tokens) || o.tokens <= 0 ||
        typeof o.name_ar !== "string" || typeof o.name_en !== "string" ||
        !Array.isArray(o.features_ar) || !Array.isArray(o.features_en) || typeof o.featured !== "boolean" ||
        !/^[a-f0-9]{64}$/.test(o.quote)) ||
      w.packages.filter(o => o.featured).length > 1 ||
      (w.packages.length > 0 && (!isPaymentLink(link) || !(link || words.trim()))) || !Array.isArray(w.payments) ||
      w.payments.some(p => !["credited","pending","rejected"].includes(p.status) ||
        (p.status === "credited") !== p.approved || !Number.isSafeInteger(p.tokens) || !validRef(p.reference)) ||
      !Array.isArray(w.entries) || w.entries.some(e => !["welcome","cash","usage"].includes(e.kind) ||
        !Number.isSafeInteger(e.delta) || !e.delta || (e.kind === "usage") !== (e.delta < 0))) {
    throw new Error("Invalid wallet");
  }
  return w;
}
