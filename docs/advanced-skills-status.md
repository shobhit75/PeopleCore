# Advanced Skills Implementation Status

Updated: 2026-12-11

This status describes artifacts added on branch feature/peoplecore-advanced-foundations. It does not claim that every assessment is complete or that the application is production-ready.

## Verified repository baseline

- The original `peoplecore.zip` archive from the repository's `main` branch was safely extracted to `peoplecore-original/` on this feature branch. The archive and the one-shot extraction workflow were later removed from this branch; the archive remains in `main`.
- The tRPC `peoplecore` procedures now require a signed-in user, derive the effective persona on the server (non-admin accounts are limited to `Employee`), enforce per-action role checks, and scope demo state per user. This is still demo data and in-memory state, not an HR role model or persistence.
- The leave-approval command now emits outbox events that match the `outbox_events` schema (uuid event ids, tenant, aggregate type) and passes a request hash to the idempotency port so a reused key with a different payload is rejected. The reference `leave_requests` table gained `approved_at` and `approval_note`.
- The security workflow now also runs Trivy and generates an SBOM for `peoplecore-original/` (including its pnpm lockfile).
- These changes were made without running the test suites; run `pnpm check`/`pnpm test` in `peoplecore-original` and `npm test` in `platform-core` (or let CI do it) before relying on them.
- The original application is React 19 + Vite + Express + tRPC + Drizzle ORM with MySQL2. It is not a Next.js/Express REST/PostgreSQL/FastAPI/Redis implementation yet.
- The original UI and `server/routers.ts` use synthetic employee/payroll data. Leave/attendance/payroll action state is held in process memory; the only original Drizzle table is the authentication `users` table.
- A new GitHub Actions workflow runs the original application's locked install, TypeScript check, Vitest suite, and production build. All four steps passed in run 48732169111.
- No production database was connected, no original migrations were applied, and no cloud infrastructure was provisioned.

## Advanced foundations in this branch

| Area | Implemented in this branch | Remaining integration/evidence |
|---|---|---|
| Enterprise architecture | DDD bounded-context map, Clean Architecture ports, CQRS leave command, ADR | Refactor existing tRPC routes to call use cases; persist aggregates |
| Database engineering | PostgreSQL reference schema, tenant RLS policies, indexes, query-plan and partitioning examples, pgvector table | Not applied; original app still uses MySQL/Drizzle; migrate the HRMS system of record and benchmark with synthetic data |
| Security | Resource-level policy helper, safe employee projection, threat model, CodeQL and Trivy workflows, optional gated ZAP DAST | Wire to verified session and every route; complete OWASP API review |
| Backend reliability | Transaction/idempotency/outbox ports and dispatcher | Durable database adapters, atomic claim/lease, consumer dedupe and concurrency tests |
| Distributed systems | Circuit breaker, compensating saga runner, dead-letter path | Persist saga checkpoints, add worker/queue adapter, prove recovery under process restart |
| Frontend engineering | Optimistic mutation rollback helper, WCAG 2.2 AA and design-system criteria | Integrate into existing React pages; axe and keyboard/screen-reader evidence |
| AI engineering | Role-filtered retrieval, deterministic reranker, retrieval evaluation, allowlisted tool registry and approval gate | No live embedding provider, cross-encoder reranker, MCP transport or LangGraph workflow integrated |
| Observability | Structured logger with sensitive-key redaction, metrics adapter port | OpenTelemetry SDK/exporters, trace propagation, Prometheus/Grafana dashboards and alerts |
| Infrastructure | Nginx TLS reverse-proxy example, Terraform AWS edge security-group module | No cloud resources applied; state backend, private app/database network, secrets and deployment pipeline remain |
| Performance | k6 health smoke scenario, PostgreSQL EXPLAIN query examples | Current app health endpoint is not verified; run k6 and DB benchmark against controlled staging |
| Engineering governance | ADR, SemVer/SBOM policy, CodeQL and SBOM workflow | Dependency review, release tags and artifact provenance |
| Data engineering | Employee batch quality validation and lineage record | No production ETL scheduler or warehouse integration |

## Test and security evidence

- Platform Core tests passed on the latest verified foundation commit before application extraction.
- Security Checks passed CodeQL analysis, SBOM generation and Trivy scanning on commit `8235683ccea7f9821f34c47fc50da483e53e9e95`.
- The CodeQL email-validation finding was addressed with bounded string checks and a regression test; Platform Core and Security Checks were rerun successfully on that commit.
- The original application's `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test`, and `pnpm build` all passed in GitHub Actions run 48732169111.
- The optional staging DAST job was skipped because no authorized target URL was supplied.

## Next integration milestone

1. Add PostgreSQL as the HRMS system of record without silently treating the existing MySQL authentication table as the HR database.
2. Implement authenticated, versioned Express REST endpoints and tenant/role/resource authorization.
3. Persist employees, departments, reporting relationships, attendance, shifts, leave balances/requests, payroll periods, runs, payslips and audit events with migrations, constraints and transactions.
4. Replace process-local demo action flags with repository-backed use cases; keep synthetic preview data explicitly separate.
5. Add PostgreSQL-backed integration tests and API documentation before marking assessments complete.
