import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { FirstLectureScreen, type FirstLectureServices } from "./FirstLectureScreen";
import { previewLectureServices } from "./previewServices";

const source = { kind: "file" as const, name: "lecture.pdf", size: 100 };
const summary = {
  title: "مقدمة في علم الخلية",
  points: [{ id: "cell", text: "الخلية هي الوحدة الأساسية للحياة." }],
  cards: [{ id: "cell", question: "ما الوحدة الأساسية للحياة؟", answer: "الخلية." }],
  topics: ["مفهوم الخلية"],
};

function setup() {
  const services = {
    pickFile: jest.fn<ReturnType<FirstLectureServices["pickFile"]>, []>().mockResolvedValue(source),
    summarize: jest.fn().mockResolvedValue(summary),
    createPlan: jest.fn().mockResolvedValue([{ id: "cell", day: 1, title: "راجع مفهوم الخلية", minutes: 30 }]),
  };
  render(<FirstLectureScreen services={services} />);
  return services;
}

function press(name: string) {
  fireEvent.press(screen.getByRole("button", { name }));
}

test("carries the selected lecture and summary into the plan", async () => {
  const services = setup();
  press("ارفع محاضرة");
  expect(await screen.findByText(source.name)).toBeTruthy();
  press("مفصّل");
  press("ابدأ التلخيص");
  expect(await screen.findByText(summary.points[0].text)).toBeTruthy();
  expect(services.summarize).toHaveBeenCalledWith(source, "مفصّل");

  press("راجع البطاقات");
  press("اكشف الإجابة");
  expect(screen.getByText("الخلية.")).toBeTruthy();

  press("حوّل الملخص إلى خطة");
  press("٥");
  press("٣٠");
  press("أنشئ خطة المراجعة");
  expect(await screen.findByText("اليوم ١ · ٣٠ دقيقة")).toBeTruthy();
  expect(services.createPlan).toHaveBeenCalledWith(summary, 5, 30);
});

test("requires pasted text and preserves it after a service error", async () => {
  const services = setup();
  services.summarize.mockRejectedValueOnce(new Error("temporary failure"));
  press("الصق نصاً");
  press("ابدأ التلخيص");
  expect(screen.getByRole("alert")).toHaveTextContent("أضف مصدراً للمحاضرة أولاً.");
  expect(services.summarize).not.toHaveBeenCalled();

  fireEvent.changeText(screen.getByLabelText("نص المحاضرة"), "محاضرة عن الخلية");
  press("ابدأ التلخيص");
  // The screen used to replace every failure with its own sentence. It now
  // shows what actually went wrong, so a student out of credit reads that
  // instead of a line that tells them nothing.
  expect(await screen.findByRole("alert")).toHaveTextContent("temporary failure");
  expect(screen.getByLabelText("نص المحاضرة")).toHaveProp("value", "محاضرة عن الخلية");
  press("ابدأ التلخيص");
  expect(await screen.findByText(summary.title)).toBeTruthy();
});

test("runs the published preview services from selecting a file through creating a plan", async () => {
  render(<FirstLectureScreen demo services={{
    ...previewLectureServices,
    pickFile: async () => source,
  }} />);

  expect(screen.getByText("ارفع محاضرتك وبطلّع لك أهم الأفكار.")).toBeTruthy();
  press("ارفع محاضرة");
  expect(await screen.findByText(source.name)).toBeTruthy();
  press("ابدأ التلخيص");
  expect(await screen.findByText("هذه النتيجة مثال جاهز لعرض الرحلة.")).toBeTruthy();
  expect(screen.getByText("أوزّع لك مراجعة هذه المحاضرة على أيامك؟")).toBeTruthy();
  press("حوّل الملخص إلى خطة");
  press("٥");
  press("٣٠");
  press("أنشئ خطة المراجعة");
  expect(await screen.findByText("خطة المراجعة جاهزة")).toBeTruthy();
  expect(screen.getByText("اليوم ٥ · ٣٠ دقيقة")).toBeTruthy();
});

test("shows the app's own Arabic wording when the failure carries no message", async () => {
  const services = setup();
  services.summarize.mockRejectedValueOnce({});
  press("الصق نصاً");
  fireEvent.changeText(screen.getByLabelText("نص المحاضرة"), "محاضرة عن الخلية");
  press("ابدأ التلخيص");
  // Not the screen's catch-all: the normalizer's standard Arabic line, the
  // same one the rest of the app shows for an unrecognised failure.
  expect(await screen.findByRole("alert")).toHaveTextContent(/حدث خطأ غير متوقع/);
});
