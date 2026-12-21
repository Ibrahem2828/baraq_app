import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { useAuthStore } from "../../store/authStore";
import { StudyDeck } from "./StudyDeck";

jest.mock("@react-navigation/native", () => ({ useIsFocused: () => true }));
jest.mock("../../services/auth/sessionCleanup", () => ({ getSessionGeneration: () => 1 }));
jest.mock("../../components/ui", () => {
  const rn = jest.requireActual("react-native");
  return { AppText: rn.Text, AppCard: rn.View, AppButton: rn.Button };
});

test("reveal, classify and remove from rescue without crossing accounts", () => {
  const cards = [{ front: "مفهوم", back: "Concept" }];
  useAuthStore.setState({ isAuthenticated: true, user: { id: 7 } as never });
  const view = render(<StudyDeck summaryId={2} cards={cards} />);
  expect(screen.queryByText("Concept")).toBeNull();
  fireEvent.press(screen.getByText("إظهار الإجابة"));
  expect(screen.getByText("Concept")).toBeTruthy();
  fireEvent.press(screen.getByText("صعبة"));
  expect(screen.queryByText("Concept")).toBeNull();
  fireEvent.press(screen.getByText(/إنقاذ الامتحان/));
  expect(screen.getByText("مفهوم")).toBeTruthy();
  fireEvent.press(screen.getByText("إظهار الإجابة"));
  fireEvent.press(screen.getByText("أعرفها"));
  expect(screen.getByText("لا توجد بطاقات صعبة هنا.")).toBeTruthy();
  fireEvent.press(screen.getByText("جميع البطاقات"));
  fireEvent.press(screen.getByText("إظهار الإجابة"));
  fireEvent.press(screen.getByText("صعبة"));
  act(() => { useAuthStore.getState().clearAuth(); });
  act(() => { useAuthStore.setState({ isAuthenticated: true, user: { id: 8 } as never }); });
  view.unmount();
  const nextView = render(<StudyDeck key="next" summaryId={2} cards={cards} rescue />);
  expect(screen.getByText("لا توجد بطاقات صعبة هنا.")).toBeTruthy();
  expect(screen.queryByText("Concept")).toBeNull();
  nextView.unmount();
  useAuthStore.getState().clearAuth();
});
