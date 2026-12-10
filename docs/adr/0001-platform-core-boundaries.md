# ADR 0001: Introduce a dependency-free platform core

- Status: Accepted
- Date: 2026-12-11

## Context
The archived PeopleCore application is a React/Vite + Express/tRPC demo with a MySQL/Drizzle user table. The assessment requires advanced patterns, but adding infrastructure dependencies before domain boundaries exist would couple the demo to unverified services.

## Decision
Create a dependency-free ESM package. Keep domain arithmetic and policies pure. Define application ports for transactions, idempotency, repositories and outbox persistence. Add deterministic Node test-runner coverage. Leave the existing app untouched until adapters and migration strategy are reviewed.

## Consequences
Core behavior can be tested without database or cloud credentials. Production durability is not claimed until real adapters are implemented and integration-tested. PostgreSQL, Redis, OpenTelemetry, vector search, Terraform and cloud resources remain explicit integration steps.