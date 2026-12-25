import type { DrugClass, ReferenceTerm } from "../../types";
import { filterDrugClasses, filterTerms, normalizeQuery, pickDisclaimer } from "../referenceSearch";

const terms: ReferenceTerm[] = [
  { term: "Homeostasis", term_ar: "الاستتباب", definition_ar: "ثبات البيئة الداخلية", category: "physiology" },
  { term: "Hyperplasia", term_ar: "فرط التنسّج", definition_ar: "زيادة عدد الخلايا", category: "pathology" },
];
const classes: DrugClass[] = [
  { name: "Beta blockers", name_ar: "حاصرات بيتا", examples: ["Propranolol", "Atenolol"], mechanism_ar: "تحصر مستقبلات بيتا", adverse_ar: "بطء القلب" },
  { name: "Statins", name_ar: "الستاتينات", examples: ["Atorvastatin"], mechanism_ar: "تثبّط HMG-CoA", adverse_ar: "ألم عضلي" },
];

test("an empty query returns everything", () => {
  expect(filterTerms(terms, "  ")).toHaveLength(2);
  expect(filterDrugClasses(classes, "")).toHaveLength(2);
});

test("terms match the English term case-insensitively, the Arabic term and the definition", () => {
  expect(filterTerms(terms, "HOMEO").map((t) => t.term)).toEqual(["Homeostasis"]);
  expect(filterTerms(terms, "الاستتباب")).toHaveLength(1);
  expect(filterTerms(terms, "الخلايا").map((t) => t.term)).toEqual(["Hyperplasia"]);
  expect(filterTerms(terms, "pathology")).toHaveLength(1);
  expect(filterTerms(terms, "zzz")).toEqual([]);
});

test("Arabic search ignores diacritics and letter variants", () => {
  expect(normalizeQuery("التنسُّج")).toBe(normalizeQuery("التنسج"));
  expect(filterTerms(terms, "فرط التنسج")).toHaveLength(1);
  expect(filterTerms(terms, "الاستتبّاب")).toHaveLength(1);
});

test("drug classes match name, Arabic name, example drugs and effects", () => {
  expect(filterDrugClasses(classes, "propranolol").map((c) => c.name)).toEqual(["Beta blockers"]);
  expect(filterDrugClasses(classes, "الستاتينات")).toHaveLength(1);
  expect(filterDrugClasses(classes, "بطء")).toHaveLength(1);
  expect(filterDrugClasses(classes, "hmg")).toHaveLength(1);
});

test("filtering never alters the English names", () => {
  expect(filterDrugClasses(classes, "atorva")[0].examples).toEqual(["Atorvastatin"]);
});

test("picks the disclaimer by language and falls back to the other one", () => {
  const d = { ar: "تنبيه", en: "Notice" };
  expect(pickDisclaimer(d, "ar")).toBe("تنبيه");
  expect(pickDisclaimer(d, "en")).toBe("Notice");
  expect(pickDisclaimer({ en: "Notice" }, "ar")).toBe("Notice");
  expect(pickDisclaimer(undefined)).toBe("");
});
