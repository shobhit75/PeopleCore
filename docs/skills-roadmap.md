# PeopleCore — Complete Skills & Engineering Roadmap

> This document combines the PeopleCore assessment handbook with the complementary skills requested for an exceptional portfolio-grade HRMS. It is a roadmap, not a claim that every listed skill is already implemented.

## 1. Product and domain scope

PeopleCore is an HRMS / workforce-management platform covering the employee lifecycle: organization structure, departments, onboarding, employee directory, attendance, shifts, leave, salary components, payroll runs, payslips, performance, documents, audit logs, and offboarding.

Primary personas: Employee, Manager, HR Officer, Payroll Specialist, Administrator.

Use synthetic employee data, configurable payroll rules, and sandbox integrations. Never process real payroll or banking instructions as part of this educational project.

## 2. Mandatory assessment skills (15 assessments)

Every assessment is mandatory in the supplied handbook. Completion requires working behavior, tests, documentation, and demonstrable evidence. A mock, stub, or simulated action must be labelled honestly.

| # | Assessment | Skills to demonstrate |
|---|---|---|
| 01 | HRMS frontend | React/Next.js, TypeScript, responsive UI, employee self-service, HR admin, manager approvals, attendance, leave, payroll summary, payslips, performance reviews, validation and accessible states |
| 02 | HRMS backend APIs | Node.js, Express, REST, modular services, employee lifecycle, departments, roles, attendance, shifts, leave, payroll, payslips, performance, validation and consistent errors |
| 03 | HR database model | PostgreSQL, relational modelling, employees, reporting lines, salary components, attendance events, leave balances, payroll periods, deductions, payslips, constraints, indexes, migrations and transactions |
| 04 | HR data security | Authentication, refresh/revocation, RBAC, resource-level authorization, least privilege, salary-field restrictions, document access, audit logs and server-side enforcement |
| 05 | Python payroll engine | Python, FastAPI, Pydantic, Decimal arithmetic, explicit rounding, gross pay, allowances, deductions, overtime, unpaid leave, payslip totals, validation, pytest and correctness/performance benchmark |
| 06 | FastAPI workforce analytics | FastAPI, synthetic-data analytics, headcount, attendance, leave utilization, hiring and attrition trends, transparent calculations and API tests |
| 07 | Attendance and leave engine | Shifts, overnight schedules, time zones, holidays, overlapping leave, approval chains, corrections, balance updates, transaction boundaries and concurrency handling |
| 08 | HR third-party integrations | Email/calendar, secure document storage, mock payroll/bank-file export, authentication, webhook verification, timeouts, retries, idempotency and sandbox-only behavior |
| 09 | Docker HRMS stack | Docker, Docker Compose, frontend, API, payroll service, analytics, PostgreSQL, Redis, scheduled workers, health checks and secure configuration |
| 10 | Git and payroll code governance | Git/GitHub, protected branches, peer review for payroll rules, migration review, release notes, traceable changes and meaningful commit history |
| 11 | HRMS CI/CD | GitHub Actions, payroll tests, API tests, security scans, Docker builds, migration validation, approval-controlled deployment and retained evidence |
| 12 | Payroll and HR testing | Unit, API, integration and end-to-end tests; rounding, leap years, overnight shifts, leave overlap, duplicate payroll execution, salary visibility, corrections, concurrency and failure paths |
| 13 | HRMS API documentation | OpenAPI/Swagger, Postman, employee/attendance/leave/payroll/payslip/performance/export contracts, validation, auth scopes, examples and error cases |
| 14 | Secure HRMS deployment | Cloud VM or managed hosting, DNS, HTTPS/TLS, private database access, secret management, encrypted backups, restore verification, monitoring and retention |
| 15 | HRMS incident simulation | Diagnose incorrect pay, duplicate payroll, attendance discrepancies, unauthorized salary access and failed jobs; reproduce, inspect logs/data, root-cause, fix, regression test and report |

### Required cross-cutting stack from the handbook

- Frontend: React, Next.js App Router, TypeScript, Tailwind CSS or Material UI.
- State/data: TanStack Query and/or Redux Toolkit; schema-based form validation.
- Core backend: Node.js, Express.js, REST APIs, modular service architecture.
- Python service: Python 3, FastAPI, Pydantic, pytest.
- Database: PostgreSQL with a justified ORM/query layer.
- Cache/jobs: Redis, BullMQ or a justified Python job mechanism.
- Authentication: JWT/session, refresh/revocation, RBAC and resource-level authorization.
- Testing: Jest or Vitest, React Testing Library, Supertest, pytest, HTTPX, Playwright.
- DevOps: Git, GitHub, Docker, Docker Compose, GitHub Actions.
- API docs: OpenAPI/Swagger and Postman collection.
- Hosting: cloud VM or managed hosting, DNS, HTTPS, reverse proxy, backups and monitoring.

A technology substitution is acceptable only with evaluator approval and a written explanation showing that learning outcomes and acceptance criteria remain satisfied.

## 3. AI and agentic engineering skills

These are assessed as extensions across the 15 assessments; they do not create additional assessment points.

### AI application engineering
- Provider-agnostic model integration; hosted or local OpenAI-compatible models.
- Prompt engineering, prompt templates and versioning.
- Structured input/output schemas and validation.
- Token budgets, timeouts, bounded retries/backoff and safe errors.
- Streaming/progressive responses, cancellation, conversation history, loading/error states.
- Grounded answers with source references, feedback and correction.
- Deterministic fixtures and an AI-off fallback so core HR workflows still work.

### Data, embeddings and retrieval
- Document ingestion, parsing, normalization, deduplication and chunking.
- Embedding generation and versioning; pgvector or justified vector-store alternative.
- Similarity search plus role/tenant metadata filtering.
- Source references, provenance, retention, deletion exclusion and re-indexing.
- Retrieval evaluation: relevance, groundedness, freshness and access-control correctness.

### Agent and tool engineering
- Bounded workflows with explicit state, checkpoints and typed tool contracts.
- Tool allowlists, per-tool authorization, argument validation and execution limits.
- Human approval for consequential or irreversible actions.
- Idempotency, correlation IDs, audit trail, safe retries and controlled recovery.
- MCP/tool integration where a real integration adds value; agent orchestration frameworks such as LangGraph are optional implementation choices, not mandatory dependencies.

### AI safety and evaluation
- Threat modelling for prompt injection, indirect prompt injection and data exfiltration.
- Sensitive-data minimization/redaction, secret isolation, rate and cost limits.
- Golden datasets and versioned evaluations for task success, retrieval quality, structured output, tool selection, refusal and regression.
- Latency/cost measurement, deterministic mocked tests and optional separately gated live-provider smoke tests.
- Model/prompt rollback, provider fallback, graceful degradation and AI incident drills.

## 4. Advanced engineering skills that raise the quality bar

These complement—not replace—the mandatory rubric.

### Architecture and domain design
- Domain-Driven Design (DDD), bounded contexts, aggregates and domain events.
- Clean Architecture / ports-and-adapters; dependency inversion.
- CQRS where read/write workloads genuinely differ.
- Architecture Decision Records (ADRs), C4 context/container/component diagrams.
- Explicit ownership of employee, attendance, leave, payroll and document data.

### Database and transaction engineering
- PostgreSQL constraints, foreign keys, unique indexes, partial indexes and query plans.
- Isolation levels, row locking, optimistic concurrency and race-condition tests.
- Decimal-safe money calculations and immutable payroll snapshots.
- Partitioning and archival strategy when measured scale justifies it.
- Migration discipline, backup/restore drills, data retention and lineage.
- pgvector and metadata-aware retrieval for approved HR knowledge.

### Security engineering
- OWASP Top 10 and OWASP API Security Top 10.
- Threat modelling, secure session lifecycle, CSRF/CORS policy and secure cookies.
- Resource-level authorization and negative permission tests.
- SAST, dependency scanning, secret scanning, DAST and security headers.
- Encryption in transit/at rest, key rotation, least privilege and auditability.
- Software Bill of Materials (SBOM) and dependency/license review.

### Distributed systems and reliability
- Transactional outbox and inbox/deduplication patterns.
- Idempotency keys and replay-safe background jobs.
- Saga/process-manager pattern for multi-step workflows.
- Circuit breakers, bulkheads, bounded retries and exponential backoff.
- Dead-letter queues, poison-message handling and operator replay controls.
- Graceful shutdown, readiness/liveness checks and dependency timeouts.

### Frontend quality
- WCAG accessibility, semantic HTML, keyboard navigation and screen-reader labels.
- Design systems, tokens, reusable components and visual consistency.
- Optimistic updates with rollback, cache invalidation and stale-data handling.
- Route-level loading, error boundaries, empty states and responsive behavior.
- React Testing Library and Playwright user-journey coverage.

### Observability and performance
- Structured logs, request/correlation IDs and audit events.
- OpenTelemetry traces, metrics and context propagation.
- Prometheus/Grafana or equivalent dashboards and actionable alerts.
- k6 load tests, profiling, database query analysis and performance budgets.
- SLOs, error budgets and evidence-based optimization.

### Infrastructure and platform engineering
- Infrastructure as Code (Terraform or equivalent).
- Nginx/reverse proxy, TLS, DNS, firewalling and private networking.
- Environment separation, immutable builds, deployment approvals and rollback.
- CI cache/artifact hygiene, migration gates and supply-chain security.

### Data engineering and BI
- ETL/ELT, reproducible pipelines, data quality checks and schema contracts.
- Data lineage, provenance, versioned datasets and privacy-aware analytics.
- Workforce KPIs, cohort analysis, headcount/attrition/attendance reporting.
- BI dashboards and clear definitions for every metric.

## 5. Adjacent and transferable skill tracks

The following broad skills can be demonstrated as optional portfolio extensions. They are not required to turn PeopleCore into an HRMS and must not displace the 15 mandatory assessments.

- Web frontend: HTML, CSS, JavaScript/TypeScript, React, Next.js, routing, state management, forms, responsive design and accessibility.
- Backend/API: Node.js, Express, REST, tRPC, Python/FastAPI, validation, authentication, webhooks and API versioning.
- Databases: SQL, relational modelling, MySQL/PostgreSQL, NoSQL concepts, caching, indexing, transactions and migrations.
- CMS/e-commerce/SEO: CMS integration, content modelling, product/catalog concepts, search metadata, structured data, sitemap and performance fundamentals. Keep these as a separate integration/demo track unless a PeopleCore use case justifies them.
- Mobile: responsive/PWA foundations, React Native or Capacitor, device permissions, offline sync and push notifications. Add only where employee self-service benefits.
- QA/testing: test planning, exploratory testing, unit/integration/E2E, API testing, accessibility, security, performance and regression automation.
- Cloud/DevOps: Linux, containers, CI/CD, hosting, DNS, TLS, backups, monitoring, infrastructure as code and incident response.
- IT support/networking: HTTP/TLS, DNS, TCP/IP, ports, reverse proxies, logs, process/service diagnosis, Linux/Windows troubleshooting and network fundamentals.
- Data/AI/BI: Python, SQL, ETL, analytics, visualization, embeddings, RAG, model evaluation and safe agentic workflows.
- Enterprise platforms: identity/SSO, HR/payroll integrations, directory services, audit/governance, workflow automation and enterprise API integration.
- Professional engineering: Git collaboration, code review, documentation, debugging, estimation, change management, stakeholder communication and live technical explanation.

## 6. Evidence standard

For each implemented skill, store evidence—not just a technology name.

| Evidence type | Examples |
|---|---|
| Source | Committed implementation, migration, workflow or configuration |
| Correctness | Unit/API/integration/E2E tests, edge-case tests, test report |
| Security | Authorization tests, threat model, scan output, secret scan |
| Operations | Health checks, logs, traces, metrics, incident report |
| Architecture | ADR, ERD, C4 diagram, sequence/data-flow diagram |
| Delivery | CI run, Docker build, deployment URL, rollback/restore proof |
| Product | Screenshots, recording, API collection and user journey |

Status vocabulary: **Verified** (implemented and evidenced), **Partial** (some behavior exists), **Missing** (not implemented), **Needs evidence** (code appears present but no reproducible proof). A demo or UI control alone does not prove a backend capability.

## 7. Prioritization

1. Close the mandatory HRMS domain and data foundation first: employee records, reporting, attendance, leave, salary components and payroll.
2. Replace demo-only state transitions with persistent, authorized, transactional services.
3. Build the Python payroll and analytics services and their contracts.
4. Add secure integrations, queues, tests, API documentation and CI.
5. Deploy with backups, observability and incident recovery evidence.
6. Add grounded AI/RAG/agents only after role-aware data access and audit controls exist.
7. Pursue adjacent mobile, CMS/e-commerce/SEO and enterprise-platform tracks only after core acceptance criteria are satisfied.

## 8. Current implementation boundary

The ZIP baseline is a React/TypeScript + Vite + Tailwind client, Node/Express + tRPC server, Drizzle + MySQL user foundation, and Vitest tests. It includes a polished synthetic HRMS dashboard and a deterministic assistant demonstration.

The supplied archive does **not** establish that the following are complete: Next.js App Router, Express REST domain APIs, PostgreSQL HR schema, FastAPI payroll/analytics services, Redis/BullMQ jobs, production HR RBAC, persistent employee/leave/payroll data, full end-to-end tests, OpenAPI/Postman, Docker Compose, GitHub Actions, secure deployment, backup/restore, or incident evidence.

Treat this section as a starting audit. Re-run checks after every implementation change and update the status only when reproducible evidence exists.
