import { formatTaskCount } from "../taskCount";

it("agrees the noun with the number", () => {
  expect(formatTaskCount(0)).toBe("لا مهام");
  expect(formatTaskCount(1)).toBe("مهمة واحدة");
  expect(formatTaskCount(2)).toBe("مهمتان");
  expect(formatTaskCount(3)).toBe("3 مهام");
  expect(formatTaskCount(10)).toBe("10 مهام");
  expect(formatTaskCount(11)).toBe("11 مهمة");
});
