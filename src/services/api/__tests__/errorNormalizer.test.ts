import axios from "axios";

import { normalizeApiError } from "../errorNormalizer";

describe("normalizeApiError", () => {
  afterEach(() => jest.restoreAllMocks());

  it("maps network errors without exposing transport details", () => {
    jest.spyOn(axios, "isAxiosError").mockReturnValue(true);
    expect(normalizeApiError({ code: "ERR_NETWORK" })).toMatchObject({ code: "NETWORK" });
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
});
