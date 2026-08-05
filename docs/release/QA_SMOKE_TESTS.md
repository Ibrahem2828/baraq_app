# QA smoke tests

Execute on each installed Preview/production candidate and record `PASS`, `FAIL`, or `BLOCKED`.

1. Launch, splash, onboarding, and RTL layout.
2. Login and bootstrap; force access-token expiry and confirm refresh rotation.
3. Complete profile and subject selection when required.
4. Upload a valid source; confirm processing and capability display.
5. Create, background, resume, complete/cancel, and restore an AI job.
6. Open its result, submit feedback when offered, and verify notification navigation.
7. Review subscription, create/reply/close support ticket, and log out.
8. Toggle offline/online, background/foreground, and confirm no false logout.
9. Open `baraq://reset-password?uid=test&token=test` only to verify route handling; never use production reset credentials in screenshots.
10. Verify no Debug screens, Dev Menu links, tokens, or API debug data are visible.
