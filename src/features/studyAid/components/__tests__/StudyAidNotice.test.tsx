import React from "react";
import { act, render, screen } from "@testing-library/react-native";

import { useAuthStore } from "../../../../store/authStore";
import { shouldShowStudyAidNotice } from "../../utils/studyAidNotice";
import { StudyAidNotice } from "../StudyAidNotice";

jest.mock("../../../../assets/assets", () => ({ assets: {} }));

const setFaculty = (faculty: string | undefined) =>
  act(() => {
    useAuthStore.setState({
      studentProfile: faculty === undefined ? null : ({ id: 1, faculty, is_setup_completed: true } as never),
    });
  });

afterEach(() => act(() => useAuthStore.setState({ studentProfile: null })));

test("only a health faculty qualifies for the notice", () => {
  expect(shouldShowStudyAidNotice("medicine")).toBe(true);
  expect(shouldShowStudyAidNotice("pharmacy")).toBe(true);
  expect(shouldShowStudyAidNotice("dentistry")).toBe(true);
  expect(shouldShowStudyAidNotice("")).toBe(false);
  expect(shouldShowStudyAidNotice(undefined)).toBe(false);
});

test("shows the non-clinical notice for a faculty student and no accuracy promise", () => {
  setFaculty("dentistry");
  render(<StudyAidNotice />);
  expect(screen.getByTestId("study-aid-notice")).toBeTruthy();
  expect(screen.getByText(/وقد يحتوي أخطاء/)).toBeTruthy();
  expect(screen.getByText(/قرار يخص مريضًا/)).toBeTruthy();
});

test("renders nothing for school students or without a profile", () => {
  setFaculty("");
  const { rerender } = render(<StudyAidNotice />);
  expect(screen.queryByTestId("study-aid-notice")).toBeNull();
  setFaculty(undefined);
  rerender(<StudyAidNotice />);
  expect(screen.queryByTestId("study-aid-notice")).toBeNull();
});
