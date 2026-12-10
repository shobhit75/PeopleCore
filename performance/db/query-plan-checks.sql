-- Run only against synthetic data in a disposable/staging database.
-- Compare plans before and after adding indexes; do not benchmark on production PII.
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, employee_number, department_id, employment_status
FROM employees
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND department_id = '00000000-0000-0000-0000-000000000002'
  AND employment_status = 'active'
ORDER BY employee_number
LIMIT 100;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id, employee_id, starts_on, ends_on, status
FROM leave_requests
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND employee_id = '00000000-0000-0000-0000-000000000002'
  AND starts_on <= DATE '2026-12-31'
  AND ends_on >= DATE '2026-12-01';

-- Record planning/execution time, buffers, row estimates vs actual rows,
-- index selectivity and p95 latency at the target synthetic dataset size.