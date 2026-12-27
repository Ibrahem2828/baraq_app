import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { OnboardingScreen } from "../../screens/OnboardingScreen";

it.each(["welcome-next", "welcome-skip"])("continues once through %s", id => {
  const finish = jest.fn();
  const view = render(<OnboardingScreen onComplete={finish} />);
  expect(view.getByText("منهج مدرسي أو دراسة مستقلة")).toBeTruthy();
  fireEvent.press(view.getByTestId(id));
  fireEvent.press(view.getByTestId(id));
  expect(finish).toHaveBeenCalledTimes(1);
});
