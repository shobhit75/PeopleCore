import { createHash } from "node:crypto";

/**
 * Deterministic UUID (version 5 layout, SHA-256 based) derived from a stable name.
 * Used so that retried commands produce the same event id and the outbox's
 * uuid primary key rejects duplicates instead of recording them twice.
 */
export function deterministicUuid(name) {
  if (typeof name !== "string" || name.length === 0) throw new TypeError("name must be a non-empty string");
  const bytes = createHash("sha256").update(name).digest().subarray(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export function sha256Hex(value) {
  return createHash("sha256").update(value).digest("hex");
}
