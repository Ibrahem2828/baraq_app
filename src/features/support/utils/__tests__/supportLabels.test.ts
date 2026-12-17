import { formatMessageCount, supportCategoryLabel } from "../supportLabels";

describe("support labels", () => {
  it("shows Arabic category names and never a raw key", () => {
    expect(supportCategoryLabel("technical")).toBe("تقني");
    expect(supportCategoryLabel("ai_result")).toBe("نتيجة ذكية");
    expect(supportCategoryLabel("something_new")).toBe("أخرى");
  });

  it("agrees the noun with the number", () => {
    expect(formatMessageCount(0)).toBe("لا رسائل");
    expect(formatMessageCount(1)).toBe("رسالة واحدة");
    expect(formatMessageCount(2)).toBe("رسالتان");
    expect(formatMessageCount(3)).toBe("3 رسائل");
    expect(formatMessageCount(11)).toBe("11 رسالة");
  });
});
