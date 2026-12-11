# PostgreSQL Performance, Isolation and Partitioning

## Isolation-level choice
- READ COMMITTED is the default for ordinary independent reads/writes.
- Use SELECT ... FOR UPDATE inside a transaction when a workflow must serialize updates to one leave request or payroll run.
- Use SERIALIZABLE only where a cross-row invariant cannot be protected by constraints/locking; retry serialization failures with a bounded retry policy.
- Set tenant context transaction-locally (SET LOCAL app.tenant_id = ...) after authenticating the actor. Never reuse pooled connections with session-level tenant context.
- Enforce invariants with unique/check/foreign-key constraints in addition to application checks.

## Query-plan workflow
1. Generate representative synthetic employee/leave/payroll rows.
2. Run EXPLAIN (ANALYZE, BUFFERS) on the critical queries.
3. Compare estimated rows with actual rows, buffer reads, sort/hash spills and execution time.
4. Add an index only when the plan and workload justify it; re-measure writes and storage.
5. Record dataset size, PostgreSQL version, query, plan and p50/p95 measurements.

Examples are in performance/db/query-plan-checks.sql.

## Partitioning decision
Do not partition small tables for portfolio decoration. Consider RANGE partitioning for high-volume append-heavy audit/event/payroll-line tables when retention, pruning or maintenance measurements justify it. Partition keys must appear in unique constraints and foreign-key design. Create future partitions ahead of time, alert on missing partitions, and test retention/archive operations. The current reference schema is not partitioned.

## pgvector
Store embedding model/version, dimensions, source ID/version, tenant ID and authorization metadata with each chunk. Apply tenant/role filters before vector ranking. Choose HNSW or IVFFlat only after recall/latency benchmarks; re-embed when model dimensions or normalization change.
