import { subjectCatalogueFilters } from "../subjectFilters";

describe("subjectCatalogueFilters", () => {
  it("never filters by grade, whatever the student typed", () => {
    // The backend matches grade exactly and nearly every subject has none, so a
    // grade filter empties the list and strands the account in onboarding.
    const filters = subjectCatalogueFilters({
      education_stage: 3,
      grade_level: "الصف الثاني عشر",
    } as never);

    expect(filters).not.toHaveProperty("grade_level");
    expect(filters.education_stage).toBe(3);
    expect(filters.is_active).toBe(true);
  });

  it("asks for the whole active catalogue when the stage is unknown", () => {
    expect(subjectCatalogueFilters(null).education_stage).toBeUndefined();
    expect(subjectCatalogueFilters({ education_stage: null }).education_stage).toBeUndefined();
  });
});
