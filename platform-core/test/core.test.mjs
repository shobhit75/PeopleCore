import test from "node:test";
import assert from "node:assert/strict";
import { deterministicUuid, parseInr, formatInr, calculatePayroll, canAccess, projectEmployee, approveLeave, dispatchOutboxBatch, CircuitBreaker, runSaga, filterAuthorizedChunks, rerankByQueryOverlap, evaluateRetrieval, validateEmployeeBatch, createLineageRecord, createLogger } from "../src/index.mjs";

test("money parses exact paise and rejects invalid input", () => {
  assert.equal(parseInr("184265.50"), 18426550n);
  assert.equal(formatInr(18426550n), "1,84,265.50");
  assert.throws(() => parseInr("1.239"));
  assert.throws(() => parseInr(12.5));
});
test("payroll totals are exact and deductions cannot exceed gross", () => {
  assert.deepEqual(calculatePayroll({ basic: 5000000n, allowances: [1000000n], deductions: [500000n] }), { grossPaise: 6000000n, deductionsPaise: 500000n, netPaise: 5500000n });
  assert.throws(() => calculatePayroll({ basic: 100n, deductions: [101n] }));
});
test("authorization is scoped to direct reports and salary is redacted", () => {
  const manager = { id: "m1", role: "manager", directReportIds: ["e1"] };
  assert.equal(canAccess({ actor: manager, action: "leave:approve:team", resource: { employeeId: "e1" } }), true);
  assert.equal(canAccess({ actor: manager, action: "leave:approve:team", resource: { employeeId: "e2" } }), false);
  assert.deepEqual(projectEmployee({ id: "e1", salaryPaise: 500n, bankAccount: "x" }), { id: "e1" });
});
function leavePorts() {
  const rows = new Map([["l1", { id: "l1", tenantId: "t1", employeeId: "e1", status: "pending" }]]), events = [], seen = new Map();
  const ports = {
    idempotency: {
      run: async (key, fn, { requestSha256 }) => {
        const hit = seen.get(key);
        if (hit) {
          if (hit.requestSha256 !== requestSha256) throw Object.assign(new Error("Idempotency key reused with a different request"), { code: "IDEMPOTENCY_KEY_REUSED" });
          return hit.value;
        }
        const value = await fn();
        seen.set(key, { requestSha256, value });
        return value;
      },
    },
    transaction: { run: fn => fn({ leaveRequests: { getForUpdate: async id => rows.get(id), save: async row => rows.set(row.id, row) }, outbox: { append: async event => events.push(event) } }) },
  };
  return { ports, events };
}
const leaveCommand = { actor: { id: "m1", role: "manager", directReportIds: ["e1"] }, requestId: "l1", employeeId: "e1", idempotencyKey: "req-1" };

test("leave command saves approval and appends one event on idempotent retry", async () => {
  const { ports, events } = leavePorts();
  assert.equal((await approveLeave(leaveCommand, ports)).status, "approved");
  await approveLeave(leaveCommand, ports);
  assert.equal(events.length, 1);
});
test("leave approval event matches the outbox_events schema shape", async () => {
  const { ports, events } = leavePorts();
  await approveLeave(leaveCommand, ports);
  const [event] = events;
  assert.match(event.eventId, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(event.tenantId, "t1");
  assert.equal(event.aggregateType, "leave_request");
  assert.equal(event.eventType, "peoplecore.leave.approved");
});
test("reusing an idempotency key with a different request is rejected", async () => {
  const { ports } = leavePorts();
  await approveLeave(leaveCommand, ports);
  await assert.rejects(() => approveLeave({ ...leaveCommand, note: "different note" }, ports), { code: "IDEMPOTENCY_KEY_REUSED" });
});
test("deterministicUuid is stable and input-sensitive", () => {
  assert.equal(deterministicUuid("a"), deterministicUuid("a"));
  assert.notEqual(deterministicUuid("a"), deterministicUuid("b"));
  assert.throws(() => deterministicUuid(""));
});
test("outbox sends successful event and dead-letters exhausted retries", async () => {
  const store = { claimPending: async () => [{ eventId: "ok", attempts: 0 }, { eventId: "bad", attempts: 7 }], markDelivered: async () => {}, markFailed: async () => {}, moveToDeadLetter: async () => {} };
  assert.deepEqual(await dispatchOutboxBatch({ store, publish: async e => { if (e.eventId === "bad") throw Error("offline"); } }), { delivered: 1, retried: 0, deadLettered: 1 });
});
test("circuit breaker opens and recovers", async () => {
  let now = 0; const breaker = new CircuitBreaker({ failureThreshold: 2, resetTimeoutMs: 10, now: () => now });
  await assert.rejects(() => breaker.execute(() => { throw Error("down"); }));
  await assert.rejects(() => breaker.execute(() => { throw Error("down"); }));
  assert.equal(breaker.state, "open");
  now = 11; assert.equal(await breaker.execute(() => "ok"), "ok");
});
test("saga compensates in reverse on failure", async () => {
  const log = [];
  const result = await runSaga([{ name: "reserve", execute: async () => { log.push("reserve"); return 1; }, compensate: async () => log.push("release") }, { name: "mail", execute: async () => { throw Error("failed"); } }], {});
  assert.equal(result.status, "compensated"); assert.deepEqual(log, ["reserve", "release"]);
});
test("RAG helpers enforce role filter and evaluate evidence", () => {
  const chunks = [{ sourceId: "policy", text: "leave approval policy", allowedRoles: ["hr"] }, { sourceId: "pay", text: "salary", allowedRoles: ["payroll"] }];
  const allowed = filterAuthorizedChunks(chunks, { id: "h1", role: "hr" });
  const ranked = rerankByQueryOverlap("leave approval", allowed);
  assert.equal(ranked[0].sourceId, "policy");
  assert.equal(evaluateRetrieval({ expectedSourceIds: ["policy"], retrievedChunks: ranked, answer: "Policy explains leave approval", requiredTerms: ["policy"] }).passed, true);
});
test("ETL detects duplicates and records lineage status", () => {
  const quality = validateEmployeeBatch([{ employeeId: "e1" }, { employeeId: "e1" }]);
  assert.equal(quality.valid, false);
  assert.equal(createLineageRecord({ pipeline: "import", source: "csv", destination: "employees", codeVersion: "abc", quality }).qualityStatus, "failed");
});
test("ETL email validation is bounded and rejects malformed input", () => {
  assert.equal(validateEmployeeBatch([{ employeeId: "e1", email: "person@example.com" }]).valid, true);
  assert.equal(validateEmployeeBatch([{ employeeId: "e2", email: "bad@@example.com" }]).errors[0].code, "INVALID_FORMAT");
  assert.equal(validateEmployeeBatch([{ employeeId: "e3", email: "a".repeat(20000) + "@example.com" }]).errors[0].code, "INVALID_FORMAT");
});
test("logger redacts sensitive nested fields", () => {
  const records = []; createLogger({ sink: row => records.push(row) }).info("event", { salary: "secret", nested: { token: "abc" } });
  assert.equal(records[0].salary, "[REDACTED]"); assert.equal(records[0].nested.token, "[REDACTED]");
});
