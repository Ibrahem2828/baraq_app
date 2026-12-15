# Prioritized backlog

Part of the [mobile professionalization plan](README.md). Order is by user impact, severity, frequency, dependency, confidence and effort. Effort uses ranges for **one engineer**, as relative sizes with assumptions: S ≈ under 1 day, M ≈ 1–3 days, L ≈ 3–8 days. They are not delivery dates, because no staffing or capacity data exists.

## Critical path

```text
P03 data layer (001-003)  →  P02 RTL fix (002)  →  P04 upload (001)  →  P01 navigation
        ↓                                                  ↓
   P03 offline/bootstrap  →  P05 AI lifecycle + form  →  P06 learning flows
                                          ↓
                       P08 hardening → P09 device QA + release (needs D-01, D-06)
```

## Smallest coherent professional release (proposed "V1.1")

This is what the plan treats as the minimum for a release that students can trust:

- F-01 data layer and contract test (P03-001…003)
- bootstrap, offline start, the no-remount flow (P03-004, -005)
- the RTL fix (P02-002) and the removal of internal text (P02-013)
- upload integrity and status (P04-001…003)
- one bottom bar, no duplicate routes (P01-001…005)
- AI status mapping, error copy, lifecycle, result without raw JSON (P05-001…007)
- quiz answer persistence and safe submit (P06-001…003)
- account deletion or a documented policy answer (P07-006 / D-01 channel)
- L3 and L4 journeys passing (P09-003…008)

Everything else is enhancement and can ship after.

## Immediate (stability and clarity)

| Rank | Finding(s) | Tasks | Effort | Depends on |
|---|---|---|---|---|
| 1 | F-01 | MOB-P03-001, -002, -003 | M (≈ 1 week incl. contract test) | none |
| 2 | F-02 | MOB-P02-002 | M | screenshot baseline |
| 3 | F-03 | MOB-P04-001 | S | a local backend |
| 4 | F-17, F-18 | MOB-P03-004, -005 | M | rank 1 |
| 5 | F-08, F-21, F-22 | MOB-P02-013, -007 | M | D-04 for the font |
| 6 | F-09, F-10, F-12, F-13 | MOB-P05-001, -002, -005, -006 | M | rank 1 |
| 7 | F-14 | MOB-P06-001…003 | M–L | rank 1 |
| 8 | F-11 | MOB-P05-007 | S | rank 6 |
| 9 | F-05 | MOB-P09-003, -004 | M | D-06 |
| 10 | F-04 | MOB-P09-001, -002 | S | D-01 |

## Near-term (structure and flows)

| Rank | Finding(s) | Tasks | Effort |
|---|---|---|---|
| 11 | F-06, F-07, F-24 | MOB-P01-001…005, MOB-P02-004, -005 | M |
| 12 | F-25, F-26 | MOB-P04-004, -006, -008; MOB-P03-002 | M |
| 13 | F-27, F-37, F-48 | MOB-P04-002, -003, -005, -007 | M |
| 14 | F-28 | MOB-P06-006, -007 | M |
| 15 | F-15, F-29 | MOB-P06-005, MOB-P05-008 | S–M |
| 16 | F-19, F-20 | MOB-P07-006, -007 | M (+B-02, X-03) |
| 17 | F-16, F-39, F-50 | MOB-P03-007, -009, -011 | S |
| 18 | F-30, F-38 | MOB-P03-008, MOB-P07-001, -002 | S–M |
| 19 | F-31, F-42 | MOB-P07-005, -009 | S |
| 20 | F-35, F-44 | MOB-P03-010 | S |

## Later (enhancement)

| Rank | Finding(s) | Tasks | Effort |
|---|---|---|---|
| 21 | F-32, F-33, F-41 | MOB-P08-002…005 | M |
| 22 | F-23 | MOB-P02-012, MOB-P08-006 | M |
| 23 | F-36 | B-03 | S (backend) |
| 24 | F-45, F-46, F-40 | MOB-P02-001, -004, -008, MOB-P08-010 | S |
| 25 | – | MOB-P06-012 (mistake review) | M |
| 26 | – | MOB-P09-009…012 (OTA policy, monitoring, iOS list) | M |
| 27 | – | MOB-P05-010 (Kholasa/Sada readiness; no code) | S |

## Parallelization

- **Stream A (data):** P03-001…003 → P04-001 → P06-001. One engineer.
- **Stream B (visual):** P02-002, then P02-001/003/004/005/006/013 (needs the RTL fix first). Can start when the screenshot baseline exists.
- **Stream C (release):** P09-001, -003, -004, -007, -011 and the Maestro flows. Independent of code changes. Needs owner decisions D-01 and D-06.
- **Stream D (backend, optional):** B-01, B-02, B-03, B-04 and B-06 (not blocking, except B-02 for deletion and B-04 for the `project` rule).

## Finding-to-task coverage

Each finding F-01…F-50 appears in [the audit](00_CURRENT_STATE_AUDIT.md#8-findings) with its task IDs. The ranked tables above cover the P0 and P1 findings. The remaining P2 findings are covered by:

| Findings | Tasks |
|---|---|
| F-34 (no contract test) | MOB-P03-003 |
| F-43 (static hub copy, unused capabilities query) | MOB-P05-008, MOB-P01-004 |
| F-47 (type drift) | MOB-P03-003 |
| F-49 (poll in flight at logout) | MOB-P05-005 |

## Out of this plan

Student web or Capacitor changes, the dashboard, backend feature work beyond B-01…B-07, iOS (D-08), Kholasa/Sada (D-02), classroom features, in-app payments.
