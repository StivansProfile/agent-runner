# Claims.Web

Next.js (App Router, TypeScript) + shadcn/ui front end for the car insurance claims system.

**Status:** UI mock-ups only. All data comes from `src/lib/mock-data.ts`; nothing calls the API yet.

## Screens

| Route      | Who            | What                                                              |
| ---------- | -------------- | ----------------------------------------------------------------- |
| `/driver`  | Driver         | My claims, progress tracker, reply-to-handler, new claim form     |
| `/handler` | Claims handler | Queue, checks, AI investigator report with evidence, decision     |
| `/admin`   | Admin          | Queue/worker stats, stuck claims + restart, services, audit log, eval score |

## Run

```bash
npm install
npm run dev     # http://localhost:3000
```

Add shadcn components with `npx shadcn@latest add <name>`.
