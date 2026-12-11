import { assertAccess } from "../security/authorization.mjs";
import { deterministicUuid, sha256Hex } from "../domain/ids.mjs";
/**
 * Ports: idempotency.run(key, fn, { requestSha256 }), transaction.run,
 * leaveRequests.getForUpdate/save, outbox.append.
 *
 * idempotency.run must store requestSha256 with the key and reject a reused key
 * whose hash differs with an error whose code is IDEMPOTENCY_KEY_REUSED
 * (matches idempotency_keys.request_sha256 in the Postgres reference schema).
 */
export async function approveLeave(command, ports) {
  const { actor, requestId, idempotencyKey, note = "" } = command;
  if (!requestId || !idempotencyKey) throw new TypeError("requestId and idempotencyKey are required");
  const action = actor?.role === "hr" || actor?.role === "admin" ? "leave:approve" : "leave:approve:team";
  assertAccess({ actor, action, resource: { employeeId: command.employeeId } });
  const requestSha256 = sha256Hex(JSON.stringify([requestId, command.employeeId, actor.id, note]));
  return ports.idempotency.run("leave-approve:" + idempotencyKey, () =>
    ports.transaction.run(async tx => {
      const request = await tx.leaveRequests.getForUpdate(requestId);
      if (!request) throw Object.assign(new Error("Leave request not found"), { code: "NOT_FOUND" });
      if (request.employeeId !== command.employeeId) throw Object.assign(new Error("Employee mismatch"), { code: "FORBIDDEN" });
      if (request.status !== "pending") throw Object.assign(new Error("Only pending leave can be approved"), { code: "CONFLICT" });
      if (actor.role === "manager" && !actor.directReportIds?.includes(request.employeeId)) throw Object.assign(new Error("Not a direct report"), { code: "FORBIDDEN" });
      if (!request.tenantId) throw Object.assign(new Error("Leave request is missing tenantId"), { code: "INVALID_STATE" });
      const approved = { ...request, status: "approved", approvedBy: actor.id, approvedAt: new Date().toISOString(), approvalNote: note };
      await tx.leaveRequests.save(approved);
      await tx.outbox.append({
        eventId: deterministicUuid(["leave-approved", request.id, actor.id].join(":")),
        tenantId: request.tenantId,
        aggregateType: "leave_request",
        aggregateId: request.id,
        eventType: "peoplecore.leave.approved",
        occurredAt: approved.approvedAt,
        payload: { requestId: request.id, employeeId: request.employeeId, approvedBy: actor.id },
      });
      return approved;
    }),
    { requestSha256 },
  );
}
