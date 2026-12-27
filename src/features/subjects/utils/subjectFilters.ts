import type { StudentProfile } from "../../profile/types";

export type SubjectCatalogueFilters = {
  page_size: number;
  education_stage?: number;
  is_active: true;
};

/**
 * Filters for the subject catalogue a student picks from during onboarding.
 *
 * The student's grade is deliberately NOT one of them. The backend matches it
 * exactly (`grade_level__iexact` in apps/subjects/views.py), while almost every
 * seeded subject carries an empty grade. Passing the free text a student types
 * — including "الصف الثاني عشر", this app's own placeholder example — therefore
 * matches nothing, and because the grade field is mandatory and the screen
 * needs one subject to continue, the account is stranded in onboarding with an
 * empty list it cannot get past. The stage is the real scope, and it is what
 * the web client has always sent.
 */
export const subjectCatalogueFilters = (
  profile: Pick<StudentProfile, "education_stage"> | null | undefined,
): SubjectCatalogueFilters => ({
  page_size: 100,
  education_stage: profile?.education_stage ?? undefined,
  is_active: true,
});
