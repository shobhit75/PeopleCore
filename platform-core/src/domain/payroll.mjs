import { addMoney } from "./money.mjs";
export function calculatePayroll({ basic, allowances = [], deductions = [], adjustments = [] }) {
  const gross = addMoney(basic, ...allowances, ...adjustments.filter(x => x.kind === "earning").map(x => x.amount));
  const totalDeductions = addMoney(...deductions, ...adjustments.filter(x => x.kind === "deduction").map(x => x.amount));
  if (totalDeductions > gross) throw new RangeError("Deductions cannot exceed gross earnings");
  return Object.freeze({ grossPaise: gross, deductionsPaise: totalDeductions, netPaise: gross - totalDeductions });
}
export function payrollSnapshotPayload({ employeeId, period, ruleVersion, components }) {
  if (!employeeId || !period || !ruleVersion) throw new TypeError("employeeId, period and ruleVersion are required");
  return Object.freeze({ employeeId, period, ruleVersion, components: structuredClone(components) });
}