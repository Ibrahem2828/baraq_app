import React from "react";
import { fireEvent, render } from "@testing-library/react-native";

import { StudyPlansScreen } from "../StudyPlansScreen";

const plan = (id: number, title: string) => ({
  id,
  title,
  status: "active",
  difficulty_level: "medium",
  generation_type: "manual",
  start_date: "2026-12-16",
  end_date: "2026-12-22",
  total_tasks: 2,
  completed_tasks: 1,
  completion_percentage: "50.00",
  subject: { id: 1, name: "Physics" },
});

jest.mock("../../../../components/layout", () => ({
  AppShell: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../../api/studyPlansQueries", () => ({
  useStudyPlansQuery: () => ({
    data: { results: [plan(1, "مراجعة الفيزياء"), plan(2, "خطة الكيمياء")] },
    isLoading: false,
    isError: false,
    isRefetching: false,
    refetch: jest.fn(),
  }),
  useTodayPlanQuery: () => ({
    data: {
      date: "2026-12-16",
      summary: { total_tasks: 2, completed_tasks: 1, pending_tasks: 1, total_estimated_minutes: 20 },
      tasks: [],
    },
  }),
}));

const navigation = { navigate: jest.fn() };

it("shows today's progress and the plans without a hero or a 'current search' line", () => {
  const screen = render(<StudyPlansScreen navigation={navigation as never} />);

  expect(screen.getByText("اليوم")).toBeTruthy();
  expect(screen.getByText(/1 من 2 مهام مكتملة/)).toBeTruthy();
  expect(screen.getByText("مراجعة الفيزياء")).toBeTruthy();
  expect(screen.getByText("خطة الكيمياء")).toBeTruthy();
  expect(screen.queryByText(/البحث الحالي/)).toBeNull();
  expect(screen.queryByText("خططك الدراسية")).toBeNull();
});

it("opens today's tasks from the first row", () => {
  const screen = render(<StudyPlansScreen navigation={navigation as never} />);

  fireEvent.press(screen.getByText("اليوم"));

  expect(navigation.navigate).toHaveBeenCalledWith("TodayTasks");
});
