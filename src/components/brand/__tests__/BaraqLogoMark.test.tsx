import React from "react";
import { render } from "@testing-library/react-native";
import { Image } from "react-native";

import { BaraqLogoMark } from "../BaraqLogoMark";

it("renders the complete brand logo once", () => {
  const { UNSAFE_getAllByType } = render(<BaraqLogoMark size="sm" />);
  expect(UNSAFE_getAllByType(Image)).toHaveLength(1);
});
