# PeopleCore — ZIP Baseline Audit

**Repository:** https://github.com/shobhit75/PeopleCore  
**Inspected artifact:** `peoplecore.zip` on `main`  
**Archive:** 250,165 bytes; 134 entries  
**Audit scope:** Static source inspection of the uploaded repository archive. No build, test, live deployment, or database execution was performed during this inspection.

## 1. What is present

| Area | Observed in archive | Evidence / qualification |
|---|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, Wouter, Radix UI components, Recharts | `client/src/pages/Home.tsx`, `client/src/App.tsx`, `package.json` |
| Data fetching | tRPC React client and TanStack Query | `client/src/lib/trpc.ts`, dependencies |
| Backend | Express 4, tRPC 11, Zod validation | `server/routers.ts`, `server/_core/trpc.ts` |
| Database | Drizzle ORM, mysql2, MySQL schema | `drizzle/schema.ts`, `drizzle/0000_initial_users.sql`, `server/db.ts` |
| Persistence | User table only in current schema | HR employee/attendance/leave/payroll tables are not present |
| Authentication foundation | Manus OAuth/session helper, signed app session, secure cookie helpers | `server/_core/oauth.ts`, `sdk.ts`, `cookies.ts`; this is not evidence of HR role authorization |
| HRMS UI | Overview, people, attendance, leave, payroll, performance, documents and audit navigation; four demo personas | `client/src/pages/Home.tsx`; dashboard data is synthetic |
| HRMS API | `peoplecore.snapshot` and `peoplecore.action` | `server/routers.ts`; demo data and module-level booleans, not persistent domain services |
| AI | AI chat UI component and deterministic policy-assistant response | `client/src/components/AIChatBox.tsx`, `server/routers.ts`; no demonstrated live LLM/RAG/agent workflow in this product slice |
| Tests | Vitest tests for demo workflows, logout/session behavior and platform helpers | `server/peoplecore.test.ts`, `server/auth.logout.test.ts`, `server/platform.test.ts` |
| Container | Single Node 22 Dockerfile with pnpm install/build/start | `Dockerfile`; no Docker Compose file appeared in the archive index |
| Tooling | pnpm 10.18, TypeScript, Prettier, Vitest | `package.json`, lockfile |

## 2. Important behavior boundaries

- The dashboard snapshot returns five synthetic employee records and fixed sample metrics.
- The role parameter changes the demo persona/view, but the PeopleCore procedures are declared with `publicProcedure`. This is not server-enforced RBAC.
- Leave approval, attendance review and payroll-open state are module-level booleans. They are process-local demo state, not durable database transactions.
- The only Drizzle table in the current schema is `users`; `drizzle/schema.ts` explicitly leaves HR entities as a TODO.
- The assistant response is deterministic and includes hard-coded source labels. It is useful as a safe demo seam, not proof of a connected model or grounded retrieval.
- Existing tests verify the synthetic snapshot, demo state transition, deterministic assistant response, logout cookie behavior and selected platform helpers. They do not yet prove the full HR workflows or the handbook's security, failure, concurrency and end-to-end acceptance criteria.
- The Dockerfile builds a single Node application. It does not demonstrate the handbook's multi-service stack.

## 3. Main gaps against the assessment

| Priority | Gap | Why it matters |
|---|---|---|
| P0 | HR domain schema and migrations | Employees, departments, manager relationships, attendance, shifts, leave, salary, payroll runs, payslips, performance and documents need durable data models |
| P0 | Server-enforced authorization | Employee, manager, HR, payroll and administrator permissions must be enforced for each resource and sensitive field |
| P0 | Real transactional business workflows | Leave approvals, attendance corrections and payroll need atomic state transitions, concurrency controls and audit history |
| P0 | Payroll engine | Use Python/FastAPI/Pydantic and Decimal with explicit rounding, configurable rules and idempotent pay-period execution |
| P1 | Workforce analytics | Build the bounded FastAPI analytics service and transparent metrics |
| P1 | Background jobs and integrations | Redis/BullMQ or justified alternative, retry-safe jobs, dead-letter handling, webhooks and sandbox exports |
| P1 | Test coverage | Add React Testing Library, Supertest/HTTPX, Playwright and edge/failure/security/concurrency cases |
| P1 | API contracts | OpenAPI/Swagger, Postman collection, versioning, pagination, request IDs and consistent errors |
| P1 | Delivery automation | Docker Compose, GitHub Actions, migration checks, security scans and approval-controlled deploys |
| P1 | Operations evidence | Health/readiness, structured logs, metrics/traces, HTTPS, private DB, backups and restore drills |
| P2 | AI extension | Provider-agnostic model service, role-aware retrieval, evaluations, tool authorization, approvals and AI incident controls |

## 4. Recommended implementation order

1. Create a real HR domain model and migration plan.
2. Implement identity-to-HR-role mapping and resource-level policy checks before exposing salary or documents.
3. Move synthetic demo data behind repositories/services, then replace it with persistent test fixtures and seed data.
4. Implement employee lifecycle, departments, shifts, attendance, leave and audit trails.
5. Implement the Decimal-based payroll service and immutable/idempotent payroll runs.
6. Add analytics, integrations and retry-safe jobs.
7. Expand automated tests and publish OpenAPI/Postman contracts.
8. Add Compose, CI/CD, deployment, backups, monitoring and incident drills.
9. Add grounded AI/RAG/agent capabilities after the access-control foundation is proven.

## 5. Repository packaging issue

The repository currently exposes the project as one ZIP file rather than a normal source tree. The roadmap and audit are being added as readable repository documentation alongside that archive. The application source inside the ZIP has not yet been unpacked and recommitted as individual source files. For sustainable development, the next repository-structure improvement should be to extract the project into the repository root while retaining the original archive under a clearly named release/backup location.

## 6. Audit status

This is a static baseline audit. It is not a test report, security certification, deployment verification, or claim of production readiness. Update this file only when a change has been executed and its evidence captured.
