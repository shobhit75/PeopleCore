const permissions = Object.freeze({
  employee: new Set(["profile:read:self", "leave:create:self", "leave:read:self", "payslip:read:self"]),
  manager: new Set(["profile:read:team", "leave:read:team", "leave:approve:team", "attendance:review:team"]),
  hr: new Set(["employee:read", "employee:write", "leave:read", "leave:approve", "attendance:read", "attendance:correct", "audit:read"]),
  payroll: new Set(["employee:read:payroll-fields", "payroll:calculate", "payroll:approve", "payslip:read"]),
  admin: new Set(["*"]),
});
export function canAccess({ actor, action, resource }) {
  if (!actor?.id || !actor.role || !action) return false;
  const grants = permissions[actor.role];
  if (!grants) return false;
  if (grants.has("*")) return true;
  if (["profile:read:self", "leave:create:self", "leave:read:self", "payslip:read:self"].includes(action)) return grants.has(action) && resource?.employeeId === actor.id;
  if (action.endsWith(":team")) return actor.role === "manager" && grants.has(action) && actor.directReportIds?.includes(resource?.employeeId) === true;
  return grants.has(action);
}
export function assertAccess(context) {
  if (!canAccess(context)) throw Object.assign(new Error("Forbidden: actor is not authorized for this resource"), { code: "FORBIDDEN" });
}
export function projectEmployee(employee, { canReadPayrollFields = false } = {}) {
  const { salaryPaise, bankAccount, taxIdentifier, ...safe } = employee;
  return canReadPayrollFields ? { ...safe, salaryPaise } : safe;
}