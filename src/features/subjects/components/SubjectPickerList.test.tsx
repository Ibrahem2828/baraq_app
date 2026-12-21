import { fireEvent, render, screen } from "@testing-library/react-native";
import { SubjectPickerList } from "./SubjectPickerList";
import type { UserSubject } from "../types";

const subject = (id: number, name: string) =>
  ({ id: id * 10, subject: { id, name, education_stage_name: "ثانوي", grade_level: "الأول" } }) as unknown as UserSubject;

it("lists the subjects and selects the tapped one", () => {
  const onSelect = jest.fn();
  const subjects = [subject(1, "فيزياء"), subject(2, "كيمياء")];
  render(<SubjectPickerList onSelect={onSelect} selectedId={1} subjects={subjects} />);
  expect(screen.getByText("فيزياء")).toBeTruthy();
  fireEvent.press(screen.getByText("كيمياء"));
  expect(onSelect).toHaveBeenCalledWith(subjects[1]);
});
