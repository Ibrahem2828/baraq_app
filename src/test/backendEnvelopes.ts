/**
 * Response shapes produced by the Django backend, copied from
 * Baraaq_back/backend/apps/common/renderers.py (EnvelopeJSONRenderer).
 * Use these in tests instead of hand-written paginated objects so that
 * contract drift is caught by the test suite.
 */
export type BackendMeta = { count: number; next: string | null; previous: string | null };

/** A DRF page ({count,next,previous,results}) after EnvelopeJSONRenderer. */
export const backendPageEnvelope = <T>(
  results: T[],
  meta: Partial<BackendMeta> = {},
) => ({
  success: true,
  message: "Success",
  data: results,
  meta: { count: meta.count ?? results.length, next: meta.next ?? null, previous: meta.previous ?? null },
  request_id: "test-request-id",
});

/** A non-paginated list or a detail response after EnvelopeJSONRenderer. */
export const backendDataEnvelope = <T>(data: T) => ({
  success: true,
  message: "Success",
  data,
  request_id: "test-request-id",
});
