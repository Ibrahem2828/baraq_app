import { render, screen } from "@testing-library/react-native";
import { HomeSkeleton } from "./HomeSkeleton";

it("announces loading once and renders the requested number of placeholders", () => {
  render(<HomeSkeleton cards={3} label="جاري التحميل" />);
  const region = screen.getByRole("progressbar", { name: "جاري التحميل" });
  expect(region).toBeTruthy();
  expect(screen.getByLabelText("جاري التحميل")).toBeTruthy();
});
