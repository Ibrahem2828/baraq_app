/* eslint-disable import/first -- jest.mock() factories must be declared before the modules they mock are imported. */
const mockGet = jest.fn();
jest.mock("../apiClient", () => ({
  apiClient: { get: (...args: unknown[]) => mockGet(...args) },
}));

import { getNotificationsApi } from "../../../features/notifications/api/notificationsApi";
import { getProjectsApi } from "../../../features/projects/api/projectsApi";
import { getQuizzesApi } from "../../../features/quizzes/api/quizzesApi";
import { getStudentSources } from "../../../features/sources/api/sourcesApi";
import { getStudyPlansApi } from "../../../features/studyPlans/api/studyPlansApi";
import { getSubjectsApi, getUserSubjectsApi } from "../../../features/subjects/api/subjectsApi";
import { backendPageEnvelope } from "../../../test/backendEnvelopes";

// Every paginated list endpoint must keep the page metadata the backend sends.
// Regression test for audit finding F-01: the client used to return only
// `data` (a bare array), so `.count` and `.results` were undefined.
const cases: Array<[string, () => Promise<unknown>]> = [
  ["user subjects", () => getUserSubjectsApi({ page_size: 1 })],
  ["subjects", () => getSubjectsApi()],
  ["projects", () => getProjectsApi()],
  ["sources", () => getStudentSources()],
  ["quizzes", () => getQuizzesApi()],
  ["study plans", () => getStudyPlansApi()],
  ["notifications", () => getNotificationsApi()],
];

describe("paginated list contract (backend envelope with meta)", () => {
  it.each(cases)("%s keeps results, count, next and previous", async (_name, call) => {
    mockGet.mockResolvedValueOnce({
      data: backendPageEnvelope([{ id: 7 }, { id: 8 }], { count: 25, next: "https://api.example/x?page=2" }),
    });
    const page = (await call()) as { results: unknown[]; count: number; next: string | null; previous: string | null };
    expect(page.results).toEqual([{ id: 7 }, { id: 8 }]);
    expect(page.count).toBe(25);
    expect(page.next).toBe("https://api.example/x?page=2");
    expect(page.previous).toBeNull();
  });

  it("returns an empty page without hiding the total", async () => {
    mockGet.mockResolvedValueOnce({ data: backendPageEnvelope([], { count: 0 }) });
    const page = await getUserSubjectsApi({ page_size: 1 });
    expect(page).toEqual({ count: 0, next: null, previous: null, results: [] });
  });

  it("rejects a list response that is neither a page nor an array", async () => {
    mockGet.mockResolvedValueOnce({ data: { success: true, data: { oops: true } } });
    await expect(getUserSubjectsApi({ page_size: 1 })).rejects.toThrow(/list/i);
  });
});
