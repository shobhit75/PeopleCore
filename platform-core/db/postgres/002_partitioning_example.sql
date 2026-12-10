-- DESIGN EXAMPLE ONLY. Do not apply without workload measurements and a migration plan.
-- Partition key is included in the primary key, as required by PostgreSQL partitioned uniqueness.
CREATE TABLE payroll_line_items_partitioned (
  tenant_id uuid NOT NULL,
  period_start date NOT NULL,
  payroll_run_id uuid NOT NULL,
  employee_id uuid NOT NULL,
  component_code text NOT NULL,
  amount_paise bigint NOT NULL CHECK (amount_paise >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, period_start, payroll_run_id, employee_id, component_code)
) PARTITION BY RANGE (period_start);

-- Example monthly partition; automate future partition creation before each month begins.
CREATE TABLE payroll_line_items_2026_12
PARTITION OF payroll_line_items_partitioned
FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

CREATE INDEX payroll_line_items_2026_12_employee_idx
ON payroll_line_items_2026_12 (tenant_id, employee_id, period_start);
