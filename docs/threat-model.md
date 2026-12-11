# PeopleCore Security Threat Model (Initial)

## Assets
Employee identity and contact details; salary and payslip data; bank/tax identifiers; leave and attendance records; uploaded documents; payroll snapshots; session credentials; integration secrets; audit evidence.

## Trust boundaries
Browser to API; API to database; API to queue/worker; worker to email/document/payroll sandbox; AI retrieval to model provider; CI to build artifact; reverse proxy to application.

## Principal threats and controls
- Broken object-level authorization: derive actor from verified session; authorize every target resource; test cross-employee and cross-tenant denial.
- Privilege escalation: never trust role fields from client input; load membership/role from server-side identity records.
- Sensitive-data exposure: safe response projections, field-level authorization, redaction, encrypted storage and no PII in logs.
- Injection and unsafe file handling: schema validation, parameterized queries, upload size/type scanning and isolated storage.
- Session abuse/CSRF: secure HttpOnly cookies, SameSite, CSRF protection for cookie-authenticated state changes, session rotation and revocation.
- Payroll replay/duplicate execution: unique pay-period guard, idempotency key, immutable input snapshot and transactional outbox.
- Queue poisoning/replay: signed/validated event envelope, deduplication, bounded retries, dead-letter queue and operator-controlled replay.
- Prompt injection/data exfiltration: retrieved documents are untrusted; filter permissions before retrieval; tool allowlist; separate tool authorization; human approval for consequential actions.
- Supply-chain compromise: lockfiles, secret scanning, dependency review, SAST, SBOM and provenance.
- Availability: timeouts, rate limits, circuit breakers, backup/restore and incident drills.

## Required verification
Run OWASP Top 10 and OWASP API Security Top 10 reviews against actual routes. Add negative authorization tests, SAST and dependency scanning in CI. Run DAST only against a controlled staging URL with synthetic data and explicit authorization. Record findings, remediation commits and regression tests.

## Scope
This is a first-pass threat model, not a penetration test or security certification. The current archive still exposes demo tRPC procedures; this model does not make those procedures secure by itself.
