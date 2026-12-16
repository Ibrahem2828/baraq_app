import { formatScore } from "../formatScore";

it("reads score before maximum without a slash that flips in RTL", () => {
  expect(formatScore("1.00", "4.00")).toBe("1 من 4");
  expect(formatScore("2.50", "4.00")).toBe("2.5 من 4");
  expect(formatScore("n/a", "4.00")).toBe("n/a من 4");
});
