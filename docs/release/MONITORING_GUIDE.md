# Monitoring guide

The mobile app includes a provider-agnostic observability adapter and root error boundary. Configure a production provider before a GO decision; this repository deliberately sends no telemetry until an approved adapter is configured.

Track only non-sensitive metadata: app version, build number, environment, route, API error code/status, request ID, and AI job status. Never send tokens, passwords, source content, summaries, transcripts, email addresses, or full API responses.

Targets are not yet measured: crash-free sessions 99.5%, login success 99%, refresh success 99.5%, upload success 95%, and AI-job completion 95% under normal service conditions.
