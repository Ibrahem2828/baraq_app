import { backendDataEnvelope, backendPageEnvelope } from "../../../../test/backendEnvelopes";
import {
  createMistakeApi,
  deleteMistakeApi,
  getMistakesApi,
  getReviewQueueApi,
  importMistakesFromAttemptApi,
  reviewFlashcardApi,
  reviewMistakeApi,
} from "../mistakesApi";

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockDelete = jest.fn();
jest.mock("../../../../services/api/apiClient", () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));
jest.mock("../../../../config/api", () => ({ apiRoute: (path: string) => `/api/v1/${path}` }));

const mistake = { id: 1, question_text: "س", status: "active", box: 0 };

beforeEach(() => {
  mockGet.mockReset();
  mockPost.mockReset();
  mockDelete.mockReset();
});

it("lists mistakes from the page envelope and sends the filters", async () => {
  mockGet.mockResolvedValue({ data: backendPageEnvelope([mistake], { count: 7 }) });
  const page = await getMistakesApi({ status: "mastered", subject: 3 });
  expect(page.results).toEqual([mistake]);
  expect(page.count).toBe(7);
  expect(mockGet).toHaveBeenCalledWith("/api/v1/mistakes/", { params: { status: "mastered", subject: 3, page_size: 100 } });
});

it("creates and unwraps a mistake", async () => {
  mockPost.mockResolvedValue({ data: backendDataEnvelope(mistake) });
  await expect(createMistakeApi({ question_text: "س" })).resolves.toEqual(mistake);
  expect(mockPost).toHaveBeenCalledWith("/api/v1/mistakes/", { question_text: "س" });
});

it("deletes by id", async () => {
  mockDelete.mockResolvedValue({});
  await deleteMistakesSafely();
  expect(mockDelete).toHaveBeenCalledWith("/api/v1/mistakes/5/");
});
const deleteMistakesSafely = () => deleteMistakeApi(5);

it("imports from an attempt and returns the created entries only", async () => {
  mockPost.mockResolvedValue({ data: backendDataEnvelope([mistake, { ...mistake, id: 2 }]) });
  const created = await importMistakesFromAttemptApi(12);
  expect(created.map((entry) => entry.id)).toEqual([1, 2]);
  expect(mockPost).toHaveBeenCalledWith("/api/v1/mistakes/import-from-attempt/", { attempt: 12 });
});

it("treats an empty import (everything already in the notebook) as an empty list", async () => {
  mockPost.mockResolvedValue({ data: backendDataEnvelope([]) });
  await expect(importMistakesFromAttemptApi(12)).resolves.toEqual([]);
});

it("posts a review result to the entry", async () => {
  mockPost.mockResolvedValue({ data: backendDataEnvelope({ ...mistake, box: 1 }) });
  const entry = await reviewMistakeApi(4, "good");
  expect(entry.box).toBe(1);
  expect(mockPost).toHaveBeenCalledWith("/api/v1/mistakes/4/review/", { result: "good" });
});

it("reads the mixed review queue as a plain list", async () => {
  const queue = [
    { kind: "mistake", mistake, flashcard: null },
    { kind: "flashcard", mistake: null, flashcard: { summary: 2, summary_title: "t", flashcard_index: 0, card: { front: "a", back: "b" }, next_review_at: null } },
  ];
  mockGet.mockResolvedValue({ data: backendDataEnvelope(queue) });
  const items = await getReviewQueueApi();
  expect(items).toHaveLength(2);
  expect(items[1].kind).toBe("flashcard");
  expect(mockGet).toHaveBeenCalledWith("/api/v1/mistakes/review-queue/", { params: { limit: 50 } });
});

it("reviews a flashcard through the flashcards endpoint", async () => {
  mockPost.mockResolvedValue({ data: backendDataEnvelope({ summary: 2, flashcard_index: 1, box: 1, next_review_at: "x", review_count: 1 }) });
  const state = await reviewFlashcardApi({ summary: 2, flashcard_index: 1, result: "easy" });
  expect(state.box).toBe(1);
  expect(mockPost).toHaveBeenCalledWith("/api/v1/mistakes/flashcards/review/", { summary: 2, flashcard_index: 1, result: "easy" });
});
