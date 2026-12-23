import { createAIJob } from "../aiJobs/api/aiJobsApi";
import { trackActiveAIJob } from "../aiJobs/storage/activeAIJobsStorage";
import { ensureProjectForSubject } from "../projects/api/ensureProject";
import { uploadStudentSource } from "../sources/api/sourcesApi";

import { createFirstLectureHandOff } from "./firstLectureServices";

jest.mock("../aiJobs/api/aiJobsApi", () => ({ createAIJob: jest.fn() }));
jest.mock("../aiJobs/storage/activeAIJobsStorage", () => ({ trackActiveAIJob: jest.fn() }));
jest.mock("../projects/api/ensureProject", () => ({ ensureProjectForSubject: jest.fn() }));
jest.mock("../sources/api/sourcesApi", () => ({ uploadStudentSource: jest.fn() }));

const file = { kind: "file" as const, name: "محاضرة.pdf", uri: "file:///l.pdf", size: 10 };

beforeEach(() => {
  jest.clearAllMocks();
  (ensureProjectForSubject as jest.Mock).mockResolvedValue({ project: { public_id: "proj-1" } });
  (uploadStudentSource as jest.Mock).mockResolvedValue({ id: 77 });
  (createAIJob as jest.Mock).mockResolvedValue({ public_id: "job-9" });
});

describe("the first lecture hand-off", () => {
  it("puts the lecture in a project, then starts one real kholasa job", async () => {
    const openProgress = jest.fn();
    await createFirstLectureHandOff({ subjectId: 5, subjectName: "أحياء", openProgress })(file, "متوسط");

    expect(ensureProjectForSubject).toHaveBeenCalledWith({ id: 5, name: "أحياء" });
    expect(uploadStudentSource).toHaveBeenCalledWith(
      expect.objectContaining({ project: "proj-1", subject: 5 }),
    );
    expect(createAIJob).toHaveBeenCalledTimes(1);
    expect(createAIJob).toHaveBeenCalledWith(
      expect.objectContaining({
        task_type: "kholasa_generate_summary",
        source: 77,
        project: "proj-1",
        input: { summary_length: "medium" },
      }),
    );
    expect(openProgress).toHaveBeenCalledWith("job-9");
  });

  it("tracks the job before leaving, so closing the app does not lose it", async () => {
    const openProgress = jest.fn();
    await createFirstLectureHandOff({ subjectId: 5, openProgress })(file, "متوسط");

    expect(trackActiveAIJob).toHaveBeenCalledWith(
      expect.objectContaining({ publicId: "job-9" }),
    );
    const tracked = (trackActiveAIJob as jest.Mock).mock.invocationCallOrder[0];
    const opened = openProgress.mock.invocationCallOrder[0];
    expect(tracked).toBeLessThan(opened);
  });

  it("charges nothing when the upload fails", async () => {
    (uploadStudentSource as jest.Mock).mockRejectedValue(new Error("no"));
    const openProgress = jest.fn();

    await expect(
      createFirstLectureHandOff({ subjectId: 5, openProgress })(file, "متوسط"),
    ).rejects.toThrow();
    expect(createAIJob).not.toHaveBeenCalled();
    expect(openProgress).not.toHaveBeenCalled();
  });

  it("refuses a source the device picker never produced", async () => {
    const openProgress = jest.fn();
    await expect(
      createFirstLectureHandOff({ openProgress })({ kind: "file", name: "a.pdf" }, "متوسط"),
    ).rejects.toThrow("تعذّر قراءة الملف");
    expect(uploadStudentSource).not.toHaveBeenCalled();
  });
});

test.each([
  ["قصير", "short"],
  ["متوسط", "medium"],
  ["مفصّل", "detailed"],
])("sends %s to the backend as %s", async (chosen, expected) => {
  // The backend takes short/medium/detailed and quietly uses medium for
  // anything else, so an unmapped Arabic label loses the student's choice.
  await createFirstLectureHandOff({ subjectId: 5, openProgress: jest.fn() })(file, chosen);
  expect(createAIJob).toHaveBeenCalledWith(
    expect.objectContaining({ input: { summary_length: expected } }),
  );
});
