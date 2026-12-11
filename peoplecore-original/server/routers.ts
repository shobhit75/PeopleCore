import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

const roleSchema = z.enum(["HR officer", "Manager", "Payroll specialist", "Employee"]);
const actionSchema = z.enum(["approveLeave", "reviewAttendance", "openPayroll", "askAssistant"]);

type DemoRole = z.infer<typeof roleSchema>;
type DemoAction = z.infer<typeof actionSchema>;

/**
 * The client-supplied role is only a *request*. Until an HR-role mapping exists
 * in the database, the only server-trusted signal is the account role:
 * admins may preview any persona; every other account is limited to "Employee".
 */
function resolveRole(accountRole: "user" | "admin", requested?: DemoRole): DemoRole {
  if (accountRole === "admin") return requested ?? "HR officer";
  return "Employee";
}

const ACTION_ROLES: Record<DemoAction, readonly DemoRole[]> = {
  approveLeave: ["HR officer", "Manager"],
  reviewAttendance: ["HR officer", "Manager"],
  openPayroll: ["HR officer", "Payroll specialist"],
  askAssistant: ["HR officer", "Manager", "Payroll specialist", "Employee"],
};

const PAYROLL_ROLES: readonly DemoRole[] = ["HR officer", "Payroll specialist"];

const employees = [
  { id: "EMP-1048", name: "Aarav Mehta", initials: "AM", department: "Engineering", title: "Senior Product Engineer", manager: "Maya Chen", status: "Active", location: "Bengaluru", joined: "12 Mar 2022", accent: "coral" },
  { id: "EMP-1032", name: "Priya Nair", initials: "PN", department: "People Operations", title: "HR Business Partner", manager: "Maya Chen", status: "Active", location: "Mumbai", joined: "04 Aug 2021", accent: "teal" },
  { id: "EMP-1107", name: "Rohan Kapoor", initials: "RK", department: "Finance", title: "Payroll Analyst", manager: "Nikhil Rao", status: "On leave", location: "Delhi", joined: "18 Nov 2023", accent: "gold" },
  { id: "EMP-0986", name: "Sana Iqbal", initials: "SI", department: "Design", title: "Product Designer", manager: "Maya Chen", status: "Active", location: "Hyderabad", joined: "27 Jan 2020", accent: "plum" },
  { id: "EMP-1120", name: "Kabir Shah", initials: "KS", department: "Sales", title: "Account Executive", manager: "Leena Menon", status: "Onboarding", location: "Pune", joined: "02 Sep 2024", accent: "blue" },
];

const auditSeed = [
  { id: "AUD-3382", actor: "Maya Chen", action: "Approved leave request", target: "Priya Nair · 19–20 Sep", time: "9 min ago", tone: "success" },
  { id: "AUD-3381", actor: "System", action: "Payroll input snapshot created", target: "September 2024 · 248 employees", time: "24 min ago", tone: "neutral" },
  { id: "AUD-3379", actor: "Nikhil Rao", action: "Corrected attendance exception", target: "Rohan Kapoor · 16 Sep", time: "41 min ago", tone: "warning" },
  { id: "AUD-3374", actor: "Priya Nair", action: "Uploaded onboarding document", target: "Kabir Shah · PAN masked", time: "1 hr ago", tone: "neutral" },
];

// Process-local demo state, scoped per signed-in user so one user's actions
// are not visible to (or applied for) anyone else. Still not durable.
type DemoState = { leaveApproved: boolean; attendanceReviewed: boolean; payrollOpened: boolean };
const demoStates = new Map<number, DemoState>();
function getDemoState(userId: number): DemoState {
  let state = demoStates.get(userId);
  if (!state) {
    state = { leaveApproved: false, attendanceReviewed: false, payrollOpened: false };
    demoStates.set(userId, state);
  }
  return state;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  peoplecore: router({
    snapshot: protectedProcedure.input(z.object({ role: roleSchema.optional() }).optional()).query(({ input, ctx }) => {
      const role = resolveRole(ctx.user.role, input?.role);
      const canSeePayroll = PAYROLL_ROLES.includes(role);
      const { leaveApproved, attendanceReviewed, payrollOpened } = getDemoState(ctx.user.id);
      return {
      viewerRole: role,
      employees,
      metrics: {
        headcount: 248,
        headcountDelta: 12,
        presentToday: 218,
        presentDelta: 4.8,
        approvals: leaveApproved ? 6 : 7,
        payrollReadiness: payrollOpened ? 100 : 92,
      },
      attention: {
        leave: leaveApproved ? "Approved" : "Needs approval",
        attendance: attendanceReviewed ? "Reviewed" : "3 exceptions",
        payroll: payrollOpened ? "Review opened" : "Ready for review",
      },
      attendanceTrend: [72, 80, 76, 88, 84, 91, 87],
      departments: [
        { name: "Engineering", value: 96, color: "coral" },
        { name: "People Ops", value: 42, color: "teal" },
        { name: "Sales", value: 38, color: "gold" },
        { name: "Finance", value: 28, color: "slate" },
      ],
      pendingLeave: {
        id: "LV-2098",
        employee: "Priya Nair",
        initials: "PN",
        type: "Earned leave",
        range: "19–20 Sep 2024",
        days: 2,
        balance: "10 days remaining",
        reason: "Family commitment",
      },
      attendanceException: {
        id: "ATT-4481",
        employee: "Rohan Kapoor",
        date: "16 Sep 2024",
        shift: "09:00–18:00 · Finance",
        issue: "Missing clock-out",
        note: "Last event recorded at 17:42 from Bengaluru office network.",
      },
      payroll: {
        id: "PAY-2024-09",
        period: "01–30 Sep 2024",
        employees: 248,
        gross: canSeePayroll ? "₹1,84,26,500" : "Restricted",
        exceptions: 4,
        updated: "10 minutes ago",
      },
      audit: auditSeed.map(item => ({ ...item }))
      };
    }),
    action: protectedProcedure.input(z.object({ action: actionSchema, role: roleSchema.optional(), query: z.string().optional() })).mutation(({ input, ctx }) => {
      const role = resolveRole(ctx.user.role, input.role);
      if (!ACTION_ROLES[input.action].includes(role)) {
        throw new TRPCError({ code: "FORBIDDEN", message: `The ${role} role cannot perform ${input.action}.` });
      }
      const state = getDemoState(ctx.user.id);
      if (input.action === "approveLeave") {
        state.leaveApproved = true;
        return { kind: "toast", message: "Leave request approved and balance updated.", state: "Approved" as const };
      }
      if (input.action === "reviewAttendance") {
        state.attendanceReviewed = true;
        return { kind: "toast", message: "Attendance exception marked for HR review.", state: "Reviewed" as const };
      }
      if (input.action === "openPayroll") {
        state.payrollOpened = true;
        return { kind: "toast", message: "September payroll run opened for review.", state: "Review opened" as const };
      }
      const normalized = (input.query ?? "").toLowerCase();
      const answer = normalized.includes("leave")
        ? "PeopleCore checks available balance, overlapping approved requests, notice rules, and approval scope before a leave request can move to Approved."
        : normalized.includes("payroll")
          ? "Payroll uses a period snapshot so the same payslip can be reproduced after a rule changes. Locked runs are corrected through an adjustment, not a silent edit."
          : "I can help explain PeopleCore policies for leave, attendance, payroll readiness, and employee lifecycle states. Ask a focused question to see the source trail.";
      return {
        kind: "assistant",
        answer,
        sources: ["Leave policy · v3.2", "PeopleCore domain rules · 16 Sep 2024"],
        provider: "Deterministic demo provider",
        safeMode: true,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
