import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

const caller = appRouter.createCaller({
  req: {} as never,
  res: { clearCookie: () => undefined } as never,
  user: null,
});

describe("PeopleCore demo workflows", () => {
  it("returns a synthetic workforce snapshot with the required modules", async () => {
    const snapshot = await caller.peoplecore.snapshot({ role: "HR officer" });
    expect(snapshot.metrics.headcount).toBe(248);
    expect(snapshot.employees).toHaveLength(5);
    expect(snapshot.pendingLeave.employee).toBe("Priya Nair");
    expect(snapshot.payroll.id).toBe("PAY-2024-09");
  });

  it("moves approval actions through explicit states", async () => {
    const approved = await caller.peoplecore.action({ action: "approveLeave", role: "HR officer" });
    expect(approved).toMatchObject({ kind: "toast", state: "Approved" });

    const snapshot = await caller.peoplecore.snapshot({ role: "HR officer" });
    expect(snapshot.attention.leave).toBe("Approved");
  });

  it("returns grounded deterministic assistant responses", async () => {
    const result = await caller.peoplecore.action({
      action: "askAssistant",
      role: "HR officer",
      query: "How is leave approval decided?",
    });
    expect(result.kind).toBe("assistant");
    if (result.kind === "assistant") {
      expect(result.sources).toContain("Leave policy · v3.2");
      expect(result.safeMode).toBe(true);
    }
  });
});
