import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { FlatList, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { SourcesScreen } from "./SourcesScreen";

jest.mock("../api/sourceCollectionsQueries", () => ({ useSourceCollectionsQuery: () => ({
  data: { results: [{ id: 1, name: "Folder", status: "active" }] }, isLoading: false, isError: false, refetch: jest.fn(),
}) }));
jest.mock("../api/sourcesQueries", () => ({ useStudentSourcesQuery: () => ({
  data: { results: [{ id: 1, title: "File", source_type: "pdf", status: "ready" }], count: 1 },
  isLoading: false, isError: false, refetch: jest.fn(),
}) }));
jest.mock("../components", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Button } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    CollectionHero: () => null, LibraryQuickActions: () => null,
    CollectionCard: ({ collection, onPress }: { collection: { name: string }; onPress: () => void }) => React.createElement(Button, { title: collection.name, onPress }),
    SourceCard: ({ source, onPress }: { source: { title: string }; onPress: () => void }) => React.createElement(Button, { title: source.title, onPress }),
  };
});

it("virtualizes folders and sources with distinct keys, safe padding and working navigation", () => {
  const navigate = jest.fn();
  const screen = render(<SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 24 } }}>
    <SourcesScreen navigation={{ navigate } as never} />
  </SafeAreaProvider>);
  const list = screen.UNSAFE_getByType(FlatList);
  expect(list.props.data.map((item: unknown) => list.props.keyExtractor(item))).toEqual(["collection-1", "sources-header", "source-1"]);
  expect(StyleSheet.flatten(list.props.contentContainerStyle).paddingBottom).toBeGreaterThanOrEqual(24);
  fireEvent.press(screen.getByText("Folder"));
  expect(navigate).toHaveBeenCalledWith("CollectionDetails", { collectionId: 1 });
  fireEvent.press(screen.getByText("File"));
  expect(navigate).toHaveBeenCalledWith("SourceDetails", { sourceId: 1 });
});
