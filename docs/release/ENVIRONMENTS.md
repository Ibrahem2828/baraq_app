# Environments

| Environment | API source | EAS channel | Approval |
| --- | --- | --- | --- |
| development | local `.env` only | development | none |
| staging | EAS environment variable `EXPO_PUBLIC_API_BASE_URL` | preview | build upload approval |
| production | EAS environment variable `EXPO_PUBLIC_API_BASE_URL` | production | build upload plus production-release approval |

Use only non-production accounts for staging tests. Never commit `.env`, credentials, tokens, database URLs, or approval secrets. Before an EAS build, provide the required value through the EAS environment and run `npm run release:validate`.
