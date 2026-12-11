# PeopleCore implementation outcomes

## Working operations console

- [ ] Build employee self-service, HR admin, manager approvals, attendance, leave, payroll summary, payslip, and performance review interfaces.
- [ ] The feature can be run and demonstrated from documented setup instructions.
- [ ] The interface handles invalid input and foreseeable failure conditions with useful, safe errors.

## Typed application foundation

- [ ] Use React, TypeScript, Tailwind CSS, and responsive components with clear module boundaries and readable naming.
- [ ] Use a typed data-loading and mutation path through tRPC/TanStack Query conventions.
- [ ] Add a route manifest listing every application route.

## Backend and domain contracts

- [ ] Implement server-owned employee, attendance, leave, payroll, payslip, and performance contracts.
- [ ] Validate all untrusted input on the server and use consistent response and error shapes.
- [ ] Preserve a path for request IDs, pagination, filtering, API versioning, and audit events.

## Security and access

- [ ] Enforce employee, manager, HR, payroll, and administrator boundaries.
- [ ] Add resource-level checks for direct reports, salary data, documents, and approval scope.
- [ ] Keep secrets out of source control and avoid exposing stack traces or sensitive data.

## AI-assisted workforce workflow

- [ ] Provide an assistant experience with progressive responses, loading/error states, cancellation, and history where appropriate.
- [ ] Show source references for grounded answers and allow the user to correct or rate an answer.
- [ ] Keep core HRMS workflows usable when the model provider is unavailable.
- [ ] Add provider-agnostic configuration, versioned prompts, structured validation, timeouts, bounded retries, and correlation IDs before enabling live model calls.
- [ ] Design retrieval metadata for role-aware access, source references, retention, re-indexing, and deleted-content exclusion.
- [ ] Require human confirmation for consequential or irreversible actions.

## Evidence and quality

- [ ] Add automated tests for success, invalid input, authorization or boundary cases, and at least one failure path.
- [ ] Document setup, design decisions, and the distinction between live and mocked integrations.
- [ ] Capture test output, screenshots, API examples, logs, or live URLs as appropriate.
- [ ] Containerize the full stack, add health checks and safe configuration, then add CI/CD and deployment evidence.
