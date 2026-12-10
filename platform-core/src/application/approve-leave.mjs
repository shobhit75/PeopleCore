import { assertAccess } from "../security/authorization.mjs";
/**
 * Ports: idempotency.run(key, callback); transaction.run(callback(tx));
 * tx.leaveRequests.getForUpdate/save; tx.outbox.append.
 * The production adapter must enforce atomic DB transactions and unique keys.
 */
export async function approveLeave(command, ports) {
  const { actor, requestId, idempotencyKey, note = "" } = command;
  if (!requestId || !idempotencyKey) throw new TypeError("requestId and idempotencyKey are required");
  assertAccess({ actor, action: "leave:approve:team", resource: { employeeId: command.employeeId } });
  return ports.idempotency.run("leave-approve:" + idempotencyKey, () =>
    ports.transaction.run(async tx => {
      const request = await tx.leaveRequests.getForUpdate(requestId);
      if (!request) throw Object.assign(new Error("Leave request not found"), { code: "NOT_FOUND" });
      if (request.employeeId !== command.employeeId) throw Object.assign(new Error("Employee mismatch"), { code: "FORBIDDEN" });
      if (request.status !== "pending") throw Object.assign(new Error("Only pending leave can be approved"), { code: "CONFLICT" });
      if (actor.role === "manager" && !actor.directReportIds?.includes(request.employeeId)) throw Object.assign(new Error("Not a direct report"), { code: "FORBIDDEN" });
      const approved = { ...request, status: "approved", approvedBy: actor.id, approvedAt: new Date().toISOString(), approvalNote: note };
      await tx.leaveRequests.save(approved);
      await tx.outbox.append({ eventId: "leave-approved:" + request.id + ":" + approved.approvedAt, type: "peoplecore.leave.approved", aggregateId: request.id, occurredAt: approved.approvedAt, payload: { requestId: request.id, employeeId: request.employeeId, approvedBy: actor.id } });
      return approved;
    })
  );
}