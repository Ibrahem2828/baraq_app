import { fireEvent, render, screen } from "@testing-library/react-native";
import { ChipChoiceField } from "../ChipChoiceField";

const options = [
  { label: "سهل", value: "easy" },
  { label: "صعب", value: "hard" },
];

it("shows the label and reports the pressed option", () => {
  const onPress = jest.fn();
  render(<ChipChoiceField isSelected={(v) => v === "easy"} label="مستوى الصعوبة" onPress={onPress} options={options} />);
  expect(screen.getByText("مستوى الصعوبة")).toBeTruthy();
  fireEvent.press(screen.getByText("صعب"));
  expect(onPress).toHaveBeenCalledWith("hard");
});
