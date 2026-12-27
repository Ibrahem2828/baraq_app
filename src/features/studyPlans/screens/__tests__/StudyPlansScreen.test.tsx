import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { FlatList, StyleSheet } from "react-native";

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
const renderScreen = () => render(
  <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, right: 0, bottom: 20, left: 0 } }}>
    <StudyPlansScreen navigation={navigation as never} />
  </SafeAreaProvider>,
);

it("shows today's progress and the plans without a hero or a 'current search' line", () => {
  const screen = renderScreen();

  expect(screen.getByText("اليوم")).toBeTruthy();
  expect(screen.getByText(/1 من 2 مهام مكتملة/)).toBeTruthy();
  expect(screen.getByText("مراجعة الفيزياء")).toBeTruthy();
  expect(screen.getByText("خطة الكيمياء")).toBeTruthy();
  expect(screen.queryByText(/البحث الحالي/)).toBeNull();
  expect(screen.queryByText("خططك الدراسية")).toBeNull();
});

it("opens today's tasks from the first row", () => {
  const screen = renderScreen();

  fireEvent.press(screen.getByText("اليوم"));

  expect(navigation.navigate).toHaveBeenCalledWith("TodayTasks");
});

it("virtualizes plans with stable keys and bottom safe-area padding", () => {
  const screen = renderScreen();
  const list = screen.UNSAFE_getByType(FlatList);
  expect(list.props.keyExtractor(list.props.data[0])).toBe("1");
  expect(StyleSheet.flatten(list.props.contentContainerStyle).paddingBottom).toBeGreaterThanOrEqual(20);
  fireEvent.press(screen.getByText("مراجعة الفيزياء"));
  expect(navigation.navigate).toHaveBeenCalledWith("StudyPlanDetails", { planId: 1 });
});
