import { configureObservability, reportError } from "../index";
import { buildObservabilityAdapter, setupObservability } from "../setup";

describe("setupObservability", () => {
  const originalFetch = global.fetch;
  const originalConsoleError = console.error;

  afterEach(() => {
    configureObservability(null);
    global.fetch = originalFetch;
    console.error = originalConsoleError;
  });

  it("wires a real adapter so captured errors are no longer dropped", () => {
    console.error = jest.fn();
    setupObservability();

    reportError({ name: "request_failed", error: new Error("boom") });

    expect(console.error).toHaveBeenCalled();
  });

  it("forwards reports to a configured collector URL", async () => {
    console.error = jest.fn();
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;
    configureObservability(buildObservabilityAdapter("https://collector.test/errors"));

    reportError({ name: "request_failed", error: new Error("boom") });
    await Promise.resolve();

    expect(fetchMock).toHaveBeenCalledWith(
      "https://collector.test/errors",
      expect.objectContaining({ method: "POST" }),
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ type: "error", name: "request_failed" });
  });

  it("never throws when the collector request fails", () => {
    console.error = jest.fn();
    global.fetch = jest.fn().mockRejectedValue(new Error("network down")) as unknown as typeof fetch;
    configureObservability(buildObservabilityAdapter("https://collector.test/errors"));

    expect(() => reportError({ name: "request_failed", error: new Error("boom") })).not.toThrow();
  });

  it("stays silent (no network call) when no collector URL is configured", () => {
    console.error = jest.fn();
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    configureObservability(buildObservabilityAdapter(""));

    reportError({ name: "request_failed", error: new Error("boom") });

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
