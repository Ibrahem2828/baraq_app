import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { OnboardingSlide } from "../OnboardingSlide";
import { onboardingSlides } from "../../data/onboardingSlides";

it("constrains the character image and permits the slide content to scroll", () => {
  const { getByTestId, getByText } = render(<OnboardingSlide slide={onboardingSlides[0]} width={320} />);
  expect(StyleSheet.flatten(getByTestId("character-visual").props.style).height).toBe(180);
  expect(getByTestId("onboarding-slide-content").props.nestedScrollEnabled).toBe(true);
  expect(getByText(onboardingSlides[0].title)).toBeTruthy();
});
