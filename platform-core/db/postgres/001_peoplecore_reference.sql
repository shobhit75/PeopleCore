-- TARGET DESIGN ONLY: not applied to the archived MySQL/Drizzle application.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE departments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, name text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), UNIQUE (tenant_id, name), UNIQUE (tenant_id, id)
);
CREATE TABLE employees (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, employee_number text NOT NULL,
 department_id uuid, manager_id uuid, full_name text NOT NULL, work_email text NOT NULL,
 employment_status text NOT NULL CHECK (employment_status IN ('onboarding','active','on_leave','offboarded')),
 joined_on date NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (tenant_id, employee_number), UNIQUE (tenant_id, id),
 FOREIGN KEY (tenant_id, department_id) REFERENCES departments(tenant_id, id),
 FOREIGN KEY (tenant_id, manager_id) REFERENCES employees(tenant_id, id)
);
CREATE INDEX employees_tenant_department_idx ON employees(tenant_id, department_id);
CREATE INDEX employees_tenant_manager_idx ON employees(tenant_id, manager_id);
CREATE TABLE leave_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, employee_id uuid NOT NULL,
 leave_type text NOT NULL, starts_on date NOT NULL, ends_on date NOT NULL,
 status text NOT NULL CHECK (status IN ('pending','approved','rejected','cancelled')),
 idempotency_key text NOT NULL, approved_by uuid, approved_at timestamptz, approval_note text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(), CHECK (ends_on >= starts_on), UNIQUE (tenant_id, idempotency_key),
 CHECK (status <> 'approved' OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)),
 FOREIGN KEY (tenant_id, employee_id) REFERENCES employees(tenant_id, id),
 FOREIGN KEY (tenant_id, approved_by) REFERENCES employees(tenant_id, id)
);
CREATE INDEX leave_requests_employee_dates_idx ON leave_requests(tenant_id, employee_id, starts_on, ends_on);
CREATE TABLE payroll_runs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, period_start date NOT NULL,
 period_end date NOT NULL, rule_version text NOT NULL,
 status text NOT NULL CHECK (status IN ('draft','calculating','review','approved','locked','failed')),
 input_snapshot_sha256 text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (tenant_id, period_start, period_end, rule_version), CHECK (period_end >= period_start)
);
CREATE TABLE outbox_events (
 event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, aggregate_type text NOT NULL,
 aggregate_id uuid NOT NULL, event_type text NOT NULL, payload jsonb NOT NULL,
 attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0), available_at timestamptz NOT NULL DEFAULT now(),
 locked_until timestamptz, delivered_at timestamptz, dead_lettered_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX outbox_pending_idx ON outbox_events(available_at, created_at) WHERE delivered_at IS NULL AND dead_lettered_at IS NULL;
CREATE TABLE idempotency_keys (
 tenant_id uuid NOT NULL, key text NOT NULL, request_sha256 text NOT NULL, response_status integer,
 response_body jsonb, completed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (tenant_id, key)
);
CREATE TABLE audit_log (
 id bigserial PRIMARY KEY, tenant_id uuid NOT NULL, actor_id uuid, action text NOT NULL,
 resource_type text NOT NULL, resource_id text NOT NULL, correlation_id text,
 metadata jsonb NOT NULL DEFAULT '{}'::jsonb, occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_tenant_time_idx ON audit_log(tenant_id, occurred_at DESC);
CREATE TABLE policy_chunks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), tenant_id uuid NOT NULL, source_id text NOT NULL,
 chunk_index integer NOT NULL, allowed_roles text[] NOT NULL, content text NOT NULL, embedding vector(1536),
 source_version text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (tenant_id, source_id, chunk_index, source_version)
);

-- Row-level tenant isolation. Set app.tenant_id transaction-locally after auth.
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees FORCE ROW LEVEL SECURITY;
CREATE POLICY employees_tenant_isolation ON employees
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests FORCE ROW LEVEL SECURITY;
CREATE POLICY leave_tenant_isolation ON leave_requests
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);

-- Add HNSW/IVFFlat only after selecting embeddings and measuring recall/latency.

ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments FORCE ROW LEVEL SECURITY;
CREATE POLICY departments_tenant_isolation ON departments
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE payroll_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_runs FORCE ROW LEVEL SECURITY;
CREATE POLICY payroll_tenant_isolation ON payroll_runs
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE outbox_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbox_events FORCE ROW LEVEL SECURITY;
CREATE POLICY outbox_tenant_isolation ON outbox_events
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE idempotency_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE idempotency_keys FORCE ROW LEVEL SECURITY;
CREATE POLICY idempotency_tenant_isolation ON idempotency_keys
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_tenant_isolation ON audit_log
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
ALTER TABLE policy_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_chunks FORCE ROW LEVEL SECURITY;
CREATE POLICY policy_chunks_tenant_isolation ON policy_chunks
 USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)
 WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);
