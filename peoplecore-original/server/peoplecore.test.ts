import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { User } from "../drizzle/schema";

function makeUser(id: number, role: User["role"]): User {
  const now = new Date();
  return {
    id,
    openId: `test-user-${id}`,
    name: `Test User ${id}`,
    email: `user${id}@example.com`,
    loginMethod: "test",
    role,
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}

function callerFor(user: User | null) {
  return appRouter.createCaller({
    req: {} as never,
    res: { clearCookie: () => undefined } as never,
    user,
  });
}

describe("PeopleCore demo workflows", () => {
  it("rejects unauthenticated access to HR data and actions", async () => {
    const anonymous = callerFor(null);
    await expect(anonymous.peoplecore.snapshot({ role: "HR officer" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.peoplecore.action({ action: "approveLeave", role: "HR officer" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("returns a synthetic workforce snapshot with the required modules for an admin", async () => {
    const snapshot = await callerFor(makeUser(101, "admin")).peoplecore.snapshot({ role: "HR officer" });
    expect(snapshot.viewerRole).toBe("HR officer");
    expect(snapshot.metrics.headcount).toBe(248);
    expect(snapshot.employees).toHaveLength(5);
    expect(snapshot.pendingLeave.employee).toBe("Priya Nair");
    expect(snapshot.payroll.id).toBe("PAY-2024-09");
    expect(snapshot.payroll.gross).toBe("₹1,84,26,500");
  });

  it("ignores a client-requested privileged role for non-admin accounts", async () => {
    const snapshot = await callerFor(makeUser(102, "user")).peoplecore.snapshot({ role: "HR officer" });
    expect(snapshot.viewerRole).toBe("Employee");
    expect(snapshot.payroll.gross).toBe("Restricted");
  });

  it("forbids non-admin accounts from privileged actions", async () => {
    const employee = callerFor(makeUser(103, "user"));
    await expect(employee.peoplecore.action({ action: "approveLeave", role: "HR officer" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(employee.peoplecore.action({ action: "openPayroll", role: "Payroll specialist" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("enforces per-persona action permissions for admins previewing roles", async () => {
    const admin = callerFor(makeUser(104, "admin"));
    await expect(admin.peoplecore.action({ action: "openPayroll", role: "Manager" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(admin.peoplecore.action({ action: "approveLeave", role: "Payroll specialist" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(admin.peoplecore.action({ action: "approveLeave", role: "Manager" })).resolves.toMatchObject({ state: "Approved" });
  });

  it("moves approval actions through explicit states and scopes them per user", async () => {
    const admin = callerFor(makeUser(105, "admin"));
    const approved = await admin.peoplecore.action({ action: "approveLeave", role: "HR officer" });
    expect(approved).toMatchObject({ kind: "toast", state: "Approved" });

    const snapshot = await admin.peoplecore.snapshot({ role: "HR officer" });
    expect(snapshot.attention.leave).toBe("Approved");

    const otherAdmin = await callerFor(makeUser(106, "admin")).peoplecore.snapshot({ role: "HR officer" });
    expect(otherAdmin.attention.leave).toBe("Needs approval");
  });

  it("returns grounded deterministic assistant responses to any signed-in user", async () => {
    const result = await callerFor(makeUser(107, "user")).peoplecore.action({
      action: "askAssistant",
      query: "How is leave approval decided?",
    });
    expect(result.kind).toBe("assistant");
    if (result.kind === "assistant") {
      expect(result.sources).toContain("Leave policy · v3.2");
      expect(result.safeMode).toBe(true);
    }
  });
});
