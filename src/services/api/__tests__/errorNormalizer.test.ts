import axios from "axios";

import { normalizeApiError } from "../errorNormalizer";

describe("normalizeApiError", () => {
  afterEach(() => jest.restoreAllMocks());

  it("maps network errors without exposing transport details", () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    expect(normalizeApiError({ code: "ERR_NETWORK" })).toMatchObject({ code: "NETWORK" });
  });

  it("normalizes real Axios transport errors instead of displaying the raw message", () => {
    const error = new axios.AxiosError("Network Error", "ERR_NETWORK");
    expect(normalizeApiError(error)).toMatchObject({
      code: "NETWORK",
      message: "تعذر الاتصال بالإنترنت. تحقّق من الشبكة ثم أعد المحاولة.",
    });
  });

  it("maps validation fields and request metadata", () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    const error = {
      response: {
        status: 400,
        data: { email: ["Validation message"] },
        headers: { "x-request-id": "request-1" },
      },
    };
    expect(normalizeApiError(error)).toEqual(expect.objectContaining({
      code: "VALIDATION",
      fieldErrors: { email: ["Validation message"] },
      requestId: "request-1",
    }));
  });

  it("preserves Django's email verification error code", () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    const error = {
      response: {
        status: 400,
        data: {
          code: "validation_error",
          errors: { error_code: ["email_not_verified"] },
          error_code: ["email_not_verified"],
        },
        headers: {},
      },
    };

    expect(normalizeApiError(error)).toEqual(expect.objectContaining({
      code: "VALIDATION",
      backendCode: "email_not_verified",
    }));
  });

  it("preserves stable codes from Django's current error envelope", () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    const error = {
      response: {
        status: 503,
        data: {
          success: false,
          message: "Request throttling is temporarily unavailable.",
          errors: {},
          code: "throttle_unavailable",
          request_id: "request-503",
        },
        headers: { "x-request-id": "request-503" },
      },
    };

    expect(normalizeApiError(error)).toEqual(expect.objectContaining({
      code: "SERVER",
      status: 503,
      message: "Request throttling is temporarily unavailable.",
      backendCode: "throttle_unavailable",
      requestId: "request-503",
    }));
  });
});
