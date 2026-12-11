# PeopleCore Platform Core

Run from this directory with Node.js 20 or newer:

    npm test

This package includes exact INR minor-unit arithmetic, deterministic payroll totals, resource-level authorization, a CQRS leave approval command, transaction/idempotency/outbox ports, outbox retry and dead-letter dispatch, circuit breaker, compensating saga, role-filtered retrieval, deterministic reranking, retrieval evaluation, ETL quality checks, lineage metadata and redacted structured logging.

Production adapters must provide durable database transactions, unique idempotency constraints, row locks, atomic outbox leases, persisted saga checkpoints, OpenTelemetry exporters and metrics backends. The archived app currently uses MySQL/Drizzle and tRPC; this package is not yet wired into its routes or schema.

The reranker is a deterministic baseline, not a trained cross-encoder. Embeddings/vector search, pgvector, MCP transport, a live model provider and LangGraph orchestration require separately configured adapters and evaluation.