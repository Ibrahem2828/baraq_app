import { createProjectApi, getProjectsApi } from "../projectsApi";
import { ensureProjectForSubject, GENERAL_PROJECT_TITLE } from "../ensureProject";
import type { Project } from "../../types";

jest.mock("../projectsApi");

const mockedList = jest.mocked(getProjectsApi);
const mockedCreate = jest.mocked(createProjectApi);

const project = (overrides: Partial<Project> = {}): Project => ({
  public_id: "p-1",
  title: "Physics",
  subject: 7,
  goal: "",
  status: "active",
  color: "",
  icon: "",
  source_count: 0,
  ai_job_count: 0,
  created_at: "2026-12-16T00:00:00Z",
  updated_at: "2026-12-16T00:00:00Z",
  ...overrides,
});

const page = (results: Project[], next: string | null = null) => ({ count: results.length, next, previous: null, results });

describe("ensureProjectForSubject (F-51)", () => {
  beforeEach(() => {
    mockedList.mockReset();
    mockedCreate.mockReset();
  });

  it("reuses an active project that already belongs to the subject", async () => {
    mockedList.mockResolvedValue(page([project({ public_id: "other", subject: 3 }), project({ public_id: "mine", subject: 7 })]));

    const result = await ensureProjectForSubject({ id: 7, name: "Physics" });

    expect(result.project.public_id).toBe("mine");
    expect(result.created).toBe(false);
    expect(mockedCreate).not.toHaveBeenCalled();
    expect(mockedList).toHaveBeenCalledWith(expect.objectContaining({ status: "active" }));
  });

  it("creates a project named after the subject when none exists", async () => {
    mockedList.mockResolvedValue(page([project({ subject: 3 })]));
    mockedCreate.mockResolvedValue(project({ public_id: "new", subject: 7, title: "الفيزياء" }));

    const result = await ensureProjectForSubject({ id: 7, name: "الفيزياء" });

    expect(mockedCreate).toHaveBeenCalledWith({ title: "الفيزياء", subject: 7 });
    expect(result).toEqual({ project: expect.objectContaining({ public_id: "new" }), created: true });
  });

  it("uses a general project when no subject is chosen, and does not hijack a subject project", async () => {
    mockedList.mockResolvedValue(page([project({ public_id: "bio", subject: 9 }), project({ public_id: "gen", subject: null, title: GENERAL_PROJECT_TITLE })]));

    const reused = await ensureProjectForSubject({ id: null });
    expect(reused.project.public_id).toBe("gen");

    mockedList.mockResolvedValue(page([project({ public_id: "bio", subject: 9 })]));
    mockedCreate.mockResolvedValue(project({ public_id: "gen2", subject: null, title: GENERAL_PROJECT_TITLE }));
    const created = await ensureProjectForSubject({ id: null });

    expect(mockedCreate).toHaveBeenCalledWith({ title: GENERAL_PROJECT_TITLE });
    expect(created.created).toBe(true);
  });

  it("finds a project on a later page instead of creating a duplicate", async () => {
    mockedList
      .mockResolvedValueOnce(page([project({ public_id: "a", subject: 1 })], "https://api/next"))
      .mockResolvedValueOnce(page([project({ public_id: "b", subject: 7 })]));

    const result = await ensureProjectForSubject({ id: 7, name: "Physics" });

    expect(result.project.public_id).toBe("b");
    expect(mockedList).toHaveBeenNthCalledWith(2, expect.objectContaining({ page: 2 }));
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("creates only one project when two callers ask at the same time", async () => {
    mockedList.mockResolvedValue(page([]));
    mockedCreate.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(project({ public_id: "once", subject: 7 })), 10)));

    const [a, b] = await Promise.all([
      ensureProjectForSubject({ id: 7, name: "Physics" }),
      ensureProjectForSubject({ id: 7, name: "Physics" }),
    ]);

    expect(mockedCreate).toHaveBeenCalledTimes(1);
    expect(a.project.public_id).toBe("once");
    expect(b.project.public_id).toBe("once");
  });

  it("does not cache a failure: the next call tries again", async () => {
    mockedList.mockResolvedValue(page([]));
    mockedCreate.mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce(project({ public_id: "ok", subject: 7 }));

    await expect(ensureProjectForSubject({ id: 7, name: "Physics" })).rejects.toThrow("network");
    const retry = await ensureProjectForSubject({ id: 7, name: "Physics" });

    expect(retry.project.public_id).toBe("ok");
  });
});
