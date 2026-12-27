import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";

import { QuizCreateScreen } from "../QuizCreateScreen";

const mockCreate = jest.fn();
const mockEnsure = jest.fn();

// The create flow belongs to Fahes; its gated routes are only registered when that flag is on.
jest.mock("../../../../config/featureFlags", () => ({
  featureFlags: { fahes: true, rasheed: false, kholasa: true, sada: false, firstLecture: false, organizations: false },
  isCharacterAvailable: (key: string) => key === "fahes" || key === "kholasa" || key === "khota",
}));
jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../api/quizzesQueries", () => ({
  useCreateQuizMutation: () => ({
    mutateAsync: (...args: unknown[]) => mockCreate(...args),
    isPending: false,
    error: null,
  }),
}));
jest.mock("../../../projects/api/projectsQueries", () => ({
  useEnsureProjectMutation: () => ({
    mutateAsync: (...args: unknown[]) => mockEnsure(...args),
    isPending: false,
    error: null,
  }),
}));
jest.mock("../../../subjects/api/subjectsQueries", () => ({
  useUserSubjectsQuery: () => ({
    data: { results: [{ id: 40, subject: { id: 4, name: "الفيزياء", grade_level: "" } }] },
    isLoading: false,
    isError: false,
    refetch: jest.fn(),
  }),
}));
jest.mock("../../../characters/components/CharacterHeroCard", () => ({ CharacterHeroCard: () => null }));

const navigation = { replace: jest.fn(), navigate: jest.fn(), setOptions: jest.fn() };

beforeEach(() => {
  mockCreate.mockReset();
  mockEnsure.mockReset();
  navigation.replace.mockReset();
});

it("creates the quiz inside the student's project for the chosen subject", async () => {
  mockEnsure.mockResolvedValue({ project: { public_id: "proj-uuid" }, created: false });
  mockCreate.mockResolvedValue({ id: 31 });
  const screen = render(<QuizCreateScreen navigation={navigation as never} route={{ key: "k", name: "QuizCreate" } as never} />);

  fireEvent.press(screen.getByText("اختر المادة"));
  fireEvent.press(screen.getAllByText("الفيزياء")[0]);
  fireEvent.changeText(screen.getByPlaceholderText("مثال: مراجعة قوانين نيوتن"), "مراجعة الحركة");
  fireEvent.press(screen.getByText("إنشاء الاختبار"));

  await waitFor(() => expect(mockCreate).toHaveBeenCalledTimes(1));
  expect(mockEnsure).toHaveBeenCalledWith({ id: 4, name: "الفيزياء" });
  expect(mockCreate.mock.calls[0][0]).toMatchObject({
    project: "proj-uuid",
    subject: 4,
    title: "مراجعة الحركة",
    generation_type: "manual",
  });
  expect(navigation.replace).toHaveBeenCalledWith("QuizDetails", { quizId: 31 });
});

it("sends nothing when the project cannot be found or created", async () => {
  mockEnsure.mockRejectedValue(new Error("no project"));
  const screen = render(<QuizCreateScreen navigation={navigation as never} route={{ key: "k", name: "QuizCreate" } as never} />);

  fireEvent.press(screen.getByText("اختر المادة"));
  fireEvent.press(screen.getAllByText("الفيزياء")[0]);
  fireEvent.changeText(screen.getByPlaceholderText("مثال: مراجعة قوانين نيوتن"), "مراجعة الحركة");
  fireEvent.press(screen.getByText("إنشاء الاختبار"));

  await waitFor(() => expect(mockEnsure).toHaveBeenCalledTimes(1));
  expect(mockCreate).not.toHaveBeenCalled();
  expect(navigation.replace).not.toHaveBeenCalled();
});
