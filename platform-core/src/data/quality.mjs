function isValidEmail(value) {
  if (typeof value !== "string" || value.length > 254 || value.length === 0) return false;
  if (/\s/.test(value)) return false;

  const at = value.indexOf("@");
  if (at <= 0 || at !== value.lastIndexOf("@") || at === value.length - 1) return false;

  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  const dot = domain.lastIndexOf(".");
  return local.length <= 64
    && domain.length <= 253
    && dot > 0
    && dot < domain.length - 1
    && !domain.startsWith(".")
    && !domain.endsWith(".");
}

export function validateEmployeeBatch(rows) {
  const errors = [], seen = new Set();
  rows.forEach((row, index) => {
    if (!row.employeeId || typeof row.employeeId !== "string") errors.push({ row: index, field: "employeeId", code: "REQUIRED" });
    else if (seen.has(row.employeeId)) errors.push({ row: index, field: "employeeId", code: "DUPLICATE" });
    else seen.add(row.employeeId);
    if (row.email && !isValidEmail(row.email)) errors.push({ row: index, field: "email", code: "INVALID_FORMAT" });
    if (row.salaryPaise !== undefined && (!Number.isSafeInteger(row.salaryPaise) || row.salaryPaise < 0)) errors.push({ row: index, field: "salaryPaise", code: "INVALID_MONEY_MINOR_UNIT" });
  });
  return { valid: errors.length === 0, rowCount: rows.length, errors };
}
export function createLineageRecord({ pipeline, source, destination, startedAt, finishedAt, inputCount, outputCount, codeVersion, quality }) {
  if (!pipeline || !source || !destination || !codeVersion) throw new TypeError("Lineage identifiers are required");
  return Object.freeze({ pipeline, source, destination, startedAt, finishedAt, inputCount, outputCount, codeVersion, qualityStatus: quality?.valid ? "passed" : "failed", errorCount: quality?.errors?.length ?? 0 });
}
