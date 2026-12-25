import axios from "axios";

import { apiCall } from "../apiCall";
import { normalizeApiError, type AppError } from "../errorNormalizer";

describe("apiCall", () => {
  afterEach(() => jest.restoreAllMocks());

  it("returns the operation result untouched", async () => {
    const payload = { id: 7, title: "ملخص" };
    await expect(apiCall(() => Promise.resolve(payload))).resolves.toBe(payload);
    await expect(apiCall(() => Promise.resolve(undefined))).resolves.toBeUndefined();
  });

  it("calls the operation exactly once and forwards no arguments", async () => {
    const operation = jest.fn().mockResolvedValue("ok");
    await expect(apiCall(operation)).resolves.toBe("ok");
    expect(operation).toHaveBeenCalledTimes(1);
    expect(operation).toHaveBeenCalledWith();
  });

  it("normalizes an axios transport error into a NETWORK AppError", async () => {
    const failure = await apiCall(() => Promise.reject(new axios.AxiosError("Network Error", "ERR_NETWORK"))).catch(
      (error: unknown) => error,
    );

    expect(failure).toEqual(
      expect.objectContaining({
        code: "NETWORK",
        message: "تعذر الاتصال بالإنترنت. تحقّق من الشبكة ثم أعد المحاولة.",
      }),
    );
  });

  it("normalizes an HTTP response error with its status, field errors and metadata", async () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    const raw = {
      response: {
        status: 400,
        data: { email: ["بريد غير صالح"] },
        headers: { "x-request-id": "req-1" },
      },
    };

    const failure = await apiCall(() => Promise.reject(raw)).catch((error: unknown) => error);

    expect(failure).toEqual(
      expect.objectContaining({
        code: "VALIDATION",
        status: 400,
        fieldErrors: { email: ["بريد غير صالح"] },
        requestId: "req-1",
        message: "بريد غير صالح",
      }),
    );
    expect(failure).toEqual(normalizeApiError(raw));
  });

  it("keeps an already-normalized AppError as the same object", async () => {
    const normalized: AppError = { code: "FORBIDDEN", message: "لا صلاحية", status: 403 };
    const failure = await apiCall(() => Promise.reject(normalized)).catch((error: unknown) => error);

    expect(failure).toBe(normalized);
  });

  it("wraps a plain Error and a non-error rejection as UNKNOWN", async () => {
    await expect(apiCall(() => Promise.reject(new Error("انقطع الحفظ")))).rejects.toEqual({
      code: "UNKNOWN",
      message: "انقطع الحفظ",
    });
    await expect(apiCall(() => Promise.reject("boom"))).rejects.toEqual({
      code: "UNKNOWN",
      message: "حدث خطأ غير متوقع. حاول مرة أخرى.",
    });
  });
});
