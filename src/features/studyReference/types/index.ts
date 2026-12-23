export type ReferenceDisclaimer = { ar: string; en: string };

export type ReferenceTerm = {
  /** English term: never translated. */
  term: string;
  term_ar: string;
  definition_ar: string;
  category: string;
};

export type DrugClass = {
  /** English class name: never translated. */
  name: string;
  name_ar: string;
  /** English drug names: never translated. */
  examples: string[];
  mechanism_ar: string;
  adverse_ar: string;
};

export type HealthReference = {
  disclaimer: ReferenceDisclaimer;
  terms: ReferenceTerm[];
  drug_classes: DrugClass[];
};
