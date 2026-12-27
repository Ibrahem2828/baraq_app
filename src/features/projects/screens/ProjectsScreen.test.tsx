import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProjectsScreen } from "./ProjectsScreen";

jest.mock("../api/projectsQueries", () => ({
  useProjectsQuery: () => ({
    data: { results: [{ public_id: "project-1", title: "Physics", status: "active", color: "", source_count: 2, ai_job_count: 1 }] },
    isLoading: false, isError: false, isRefetching: false, refetch: jest.fn(),
  }),
}));

it("virtualizes projects with stable IDs, safe padding and working navigation", () => {
  const navigate = jest.fn();
  const screen = render(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 24 } }}>
    <ProjectsScreen navigation={{ navigate } as never} />
  </SafeAreaProvider>);
  const list = screen.UNSAFE_getByType(FlatList);
  expect(list.props.keyExtractor(list.props.data[0])).toBe("project-1");
  expect(StyleSheet.flatten(list.props.contentContainerStyle).paddingBottom).toBeGreaterThanOrEqual(24);
  fireEvent.press(screen.getByText("Physics"));
  expect(navigate).toHaveBeenCalledWith("ProjectDetails", { projectId: "project-1" });
});
