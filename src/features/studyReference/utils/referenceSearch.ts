import type { DrugClass, ReferenceDisclaimer, ReferenceTerm } from "../types";

/** Lower-case, strip Arabic diacritics/tatweel and unify alef/ya/ta-marbuta so Arabic search is forgiving. */
export const normalizeQuery = (value: string): string =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

const matches = (query: string, fields: readonly string[]): boolean =>
  fields.some((field) => normalizeQuery(field).includes(query));

export const filterTerms = (terms: readonly ReferenceTerm[], query: string): ReferenceTerm[] => {
  const q = normalizeQuery(query);
  if (!q) return [...terms];
  return terms.filter((t) => matches(q, [t.term, t.term_ar, t.definition_ar, t.category]));
};

export const filterDrugClasses = (classes: readonly DrugClass[], query: string): DrugClass[] => {
  const q = normalizeQuery(query);
  if (!q) return [...classes];
  return classes.filter((c) =>
    matches(q, [c.name, c.name_ar, c.mechanism_ar, c.adverse_ar, ...c.examples]),
  );
};

export type AppLanguage = "ar" | "en";

/** The server notice in the app language; the app is Arabic-only today, so "ar" is the default. */
export const pickDisclaimer = (
  disclaimer: Partial<ReferenceDisclaimer> | null | undefined,
  language: AppLanguage = "ar",
): string => disclaimer?.[language] || disclaimer?.ar || disclaimer?.en || "";
