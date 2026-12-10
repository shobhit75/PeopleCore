export function validateEmployeeBatch(rows) {
  const errors = [], seen = new Set();
  rows.forEach((row, index) => {
    if (!row.employeeId || typeof row.employeeId !== "string") errors.push({ row: index, field: "employeeId", code: "REQUIRED" });
    else if (seen.has(row.employeeId)) errors.push({ row: index, field: "employeeId", code: "DUPLICATE" });
    else seen.add(row.employeeId);
    if (row.email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(row.email)) errors.push({ row: index, field: "email", code: "INVALID_FORMAT" });
    if (row.salaryPaise !== undefined && (!Number.isSafeInteger(row.salaryPaise) || row.salaryPaise < 0)) errors.push({ row: index, field: "salaryPaise", code: "INVALID_MONEY_MINOR_UNIT" });
  });
  return { valid: errors.length === 0, rowCount: rows.length, errors };
}
export function createLineageRecord({ pipeline, source, destination, startedAt, finishedAt, inputCount, outputCount, codeVersion, quality }) {
  if (!pipeline || !source || !destination || !codeVersion) throw new TypeError("Lineage identifiers are required");
  return Object.freeze({ pipeline, source, destination, startedAt, finishedAt, inputCount, outputCount, codeVersion, qualityStatus: quality?.valid ? "passed" : "failed", errorCount: quality?.errors?.length ?? 0 });
}