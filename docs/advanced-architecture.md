# PeopleCore Advanced Architecture

## DDD bounded contexts
Identity & Access owns verified actors and memberships. People owns employee lifecycle and reporting lines. Time owns shifts and clock events. Leave owns requests, balances and approvals. Payroll owns immutable period snapshots, rule versions, calculations and payslips. Workforce Intelligence owns governed analytical projections. Knowledge Assistant owns policy ingestion, embeddings, retrieval and evaluation. Contexts publish domain events instead of writing into one another's tables.

## Clean Architecture and CQRS
Domain rules are pure modules in platform-core/src/domain. Application use cases depend on ports. Database, queue, email, storage, telemetry and AI providers are infrastructure adapters. Transport handlers validate input and invoke use cases. Separate commands and queries where useful; do not introduce distributed databases or event sourcing merely to claim CQRS.

## Reliability invariants
Payroll uses idempotency keys, unique pay-period guards, immutable input snapshots and explicit rule versions. Leave approval locks its request and updates its ledger in one transaction. The outbox row is inserted in that same transaction. Workers atomically lease rows, publish at least once, and consumers deduplicate by event ID. Retries are bounded; poison events enter a dead-letter queue. Multi-service onboarding/export uses persisted saga state and compensations.

## PostgreSQL target
The archived app currently uses MySQL + Drizzle for its user table. The PostgreSQL reference migration is a target design, not applied. Reconcile auth data, ORM, migrations, backups and deployment credentials before switching. Validate EXPLAIN ANALYZE plans, partitioning and pgvector indexes against representative synthetic data.

## Security
Never trust a role supplied by the browser. Derive actor identity from a verified session, load organization membership server-side, and authorize each target resource. Salary, bank, tax and identity fields are excluded from default projections. Log access decisions without sensitive values.

## AI and agent safety
Filter retrieval by document permissions before ranking. Cite source IDs and evaluate answers against versioned golden cases. Agent tools must be allowlisted, schema-validated and independently authorized. Consequential actions require human approval. Retrieved text is untrusted input and cannot grant tool permissions.

## Frontend accessibility
Target WCAG 2.2 AA: semantic landmarks, keyboard-complete flows, visible focus, labels, error associations, contrast and reduced motion. Optimistic updates must roll back and reconcile with server-confirmed state.

## Observability and performance
Use structured logs with correlation IDs, OpenTelemetry traces across API/worker/provider boundaries, low-cardinality metrics, Prometheus/Grafana dashboards and k6 tests with synthetic accounts. Benchmark queries with realistic data and query plans.

## Infrastructure and governance
Terraform modules pin providers and use remote state with locking; Nginx examples require managed TLS certificates and private upstream networking. Use ADRs, SemVer, dependency/secret scanning and an SBOM generated from the exact release artifact. A clean scanner report is not a security certification.