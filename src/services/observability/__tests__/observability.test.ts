import {
  configureObservability,
  reportError,
  setAnalyticsConsent,
  trackEvent,
  type ObservabilityAdapter,
  type ObservabilityError,
  type ObservabilityEvent,
} from "../index";

describe("observability privacy boundary", () => {
  const capturedErrors: ObservabilityError[] = [];
  const capturedEvents: ObservabilityEvent[] = [];
  const adapter: ObservabilityAdapter = {
    captureError: (event) => capturedErrors.push(event),
    trackEvent: (event) => capturedEvents.push(event),
  };

  beforeEach(() => {
    capturedErrors.length = 0;
    capturedEvents.length = 0;
    configureObservability(adapter);
    setAnalyticsConsent(false);
  });

  afterAll(() => {
    configureObservability(null);
    setAnalyticsConsent(false);
  });

  it("does not send analytics before explicit consent", () => {
    trackEvent({ name: "ai_job_created", attributes: { taskType: "summary" } });

    expect(capturedEvents).toEqual([]);
  });

  it("redacts sensitive attributes and error messages", () => {
    reportError({
      name: "request_failed",
      error: new Error("Bearer access token must never leave the device"),
      attributes: {
        accessToken: "private",
        email: "student@example.test",
        status: 503,
      },
    });

    expect(capturedErrors).toHaveLength(1);
    expect(capturedErrors[0].attributes).toEqual({ status: 503 });
    expect(capturedErrors[0].error?.message).toBe("Error");
  });

  it("sends only sanitized analytics after consent", () => {
    setAnalyticsConsent(true);
    trackEvent({
      name: "ai_result_opened",
      attributes: { resultType: "summary", sourceTitle: "private source" },
    });

    expect(capturedEvents).toEqual([
      { name: "ai_result_opened", attributes: { resultType: "summary" } },
    ]);
  });
});