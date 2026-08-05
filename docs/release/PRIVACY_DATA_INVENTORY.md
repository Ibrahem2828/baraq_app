# Privacy data inventory

| Data | Purpose | Stored by app | Sent to backend | Notes |
| --- | --- | --- | --- | --- |
| Access/refresh tokens | authenticated session | Expo SecureStore | refresh/logout only | never log or analytics |
| Profile and subjects | personalised study experience | memory/query cache | yes | clear on logout |
| Source files and extracted content | study features and AI | temporary picker/cache only | yes | do not include in telemetry |
| AI jobs/results/transcripts/summaries | requested learning output | query cache | yes | sensitive educational content |
| Notifications/support messages | product communication | query cache | yes | clear on logout where applicable |
| Crash/error metadata | reliability | no provider configured yet | only after approved setup | exclude personal content |

Legal, store Data Safety, and App Privacy declarations require product/legal confirmation before submission.
