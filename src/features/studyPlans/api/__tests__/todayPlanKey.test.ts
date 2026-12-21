import { QueryClient } from "@tanstack/react-query";

import { studyPlansQueryKeys } from "../studyPlansQueries";

describe("today plan cache key", () => {
  it("is per local date, so yesterday's plan is not today's", () => {
    expect(studyPlansQueryKeys.todayPlanFor("2026-12-16")).not.toEqual(
      studyPlansQueryKeys.todayPlanFor("2026-12-17"),
    );
  });

  it("is still reached by the shared prefix every task mutation invalidates", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
    client.setQueryData(studyPlansQueryKeys.todayPlanFor("2026-12-16"), { tasks: [] });

    await client.invalidateQueries({ queryKey: studyPlansQueryKeys.todayPlan });

    expect(client.getQueryState(studyPlansQueryKeys.todayPlanFor("2026-12-16"))?.isInvalidated).toBe(true);
    client.clear();
  });
});
