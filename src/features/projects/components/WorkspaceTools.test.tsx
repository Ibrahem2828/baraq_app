import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { AppStackParamList } from "../../../navigation/types";
import type { Project } from "../types";
import { WorkspaceTools } from "./WorkspaceTools";

jest.mock("../../conversation/Conversation", () => ({
  Conversation: ({ initial, target }: { initial: string; target: { id: number } }) => {
    const { Text } = jest.requireActual("react-native");
    return <Text>{initial + "-" + target.id}</Text>;
  },
}));
jest.mock("../../sources/api/sourceCollectionsQueries", () => ({
  useSourceCollectionCapabilitiesQuery: () => ({}),
  useSourceCollectionsQuery: () => ({ data: { results: [{ id: 8, project: "a", name: "محاضرات" }] } }),
}));
jest.mock("../../sources/api/sourcesQueries", () => ({
  useStudentSourceCapabilitiesQuery: () => ({ isSuccess: true, data: {} }),
  useStudentSourcesQuery: (params: { project: string }) => ({ data: { results: [
    { id: 1, title: "ملف مرتبط", collection_id: 8, status: "ready", source_type: "pdf" },
    { id: 2, title: "ملف مختلف", project: params.project === "a" ? "b" : "a", collection_id: 8, status: "ready", source_type: "pdf" },
    { id: 3, title: "ملف مجهول", status: "ready", source_type: "pdf" },
  ] } }),
}));

it("excludes unknown and conflicting project links and forwards the chosen assistant", () => {
  const navigate = jest.fn();
  const screen = render(<WorkspaceTools project={{ public_id: "a", source_count: 1 } as Project}
    navigation={{ navigate } as unknown as NativeStackNavigationProp<AppStackParamList>} />);
  expect(screen.getByText("ملف مرتبط")).toBeTruthy();
  expect(screen.queryByText("ملف مختلف")).toBeNull();
  expect(screen.queryByText("ملف مجهول")).toBeNull();
  fireEvent.press(screen.getByLabelText("خُطى"));
  fireEvent.press(screen.getByText("بناء خطة"));
  expect(screen.getByText("khota-1")).toBeTruthy();
});

it("opens the dedicated screens for the other three companions", () => {
  const navigate = jest.fn();
  const screen = render(<WorkspaceTools project={{ public_id: "a", source_count: 1 } as Project}
    navigation={{ navigate } as unknown as NativeStackNavigationProp<AppStackParamList>} />);
  fireEvent.press(screen.getByLabelText("فاحص"));
  fireEvent.press(screen.getByLabelText("صدى"));
  fireEvent.press(screen.getByLabelText("رشيد"));
  expect(navigate.mock.calls).toEqual([["Fahes"], ["Sada"], ["Rasheed"]]);
});
