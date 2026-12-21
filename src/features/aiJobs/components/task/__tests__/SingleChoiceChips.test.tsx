import { fireEvent, render, screen } from "@testing-library/react-native";
import { SingleChoiceChips } from "../SingleChoiceChips";

const options = [
  { value: 7, label: "أسبوع" },
  { value: 14, label: "أسبوعان" },
];

it("marks only the current option selected and reports a change", () => {
  const onChange = jest.fn();
  render(<SingleChoiceChips onChange={onChange} options={options} value={7} />);
  const radios = screen.getAllByRole("radio");
  expect(radios).toHaveLength(2);
  expect(radios[0].props.accessibilityState).toMatchObject({ selected: true });
  expect(radios[1].props.accessibilityState).toMatchObject({ selected: false });
  fireEvent.press(screen.getByText("أسبوعان"));
  expect(onChange).toHaveBeenCalledWith(14);
});
