import test from "node:test";
import assert from "node:assert/strict";
import { runOptimisticMutation, createToolRegistry } from "../src/index.mjs";

test("optimistic mutation rolls back the exact prior state after failure", async () => {
  let state = { status: "pending", count: 1 };
  const result = await runOptimisticMutation({
    read: () => state,
    write: value => { state = value; },
    apply: value => ({ ...value, status: "approved" }),
    persist: async () => { throw Error("network failure"); },
  });
  assert.equal(result.status, "rolled_back");
  assert.deepEqual(state, { status: "pending", count: 1 });
});

test("tool registry rejects unlisted tools and requires approval for consequential actions", async () => {
  let executed = false;
  const registry = createToolRegistry({
    tools: [{ name: "create-payroll-export", validate: input => {
      if (!input?.period) throw Error("period required");
      return input;
    }, requiresApproval: true, approvalTokenVerifier: token => token === "approved", execute: async () => { executed = true; return "queued"; } }],
    authorize: ({ actor }) => actor.role === "payroll",
    requestApproval: async () => "approval-123",
  });
  await assert.rejects(() => registry.invoke({ name: "delete-database", input: {}, actor: { id: "p1", role: "payroll" } }), { code: "TOOL_NOT_ALLOWED" });
  const pending = await registry.invoke({ name: "create-payroll-export", input: { period: "2026-12" }, actor: { id: "p1", role: "payroll" } });
  assert.equal(pending.status, "approval_required");
  assert.equal(executed, false);
  await assert.rejects(() => registry.invoke({ name: "create-payroll-export", input: { period: "2026-12", approvalToken: "bad" }, actor: { id: "p1", role: "payroll" }, approved: true }), { code: "APPROVAL_REQUIRED" });
  assert.equal(executed, false);
});