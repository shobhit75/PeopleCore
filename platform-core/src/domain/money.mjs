/** INR is stored as integer paise. Accept strings, never binary floats. */
export function parseInr(value) {
  if (typeof value !== "string" || !/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(value)) throw new TypeError("Expected non-negative INR decimal string");
  const [rupees, fraction = ""] = value.split(".");
  return BigInt(rupees) * 100n + BigInt((fraction + "00").slice(0, 2));
}
export function formatInr(paise) {
  if (typeof paise !== "bigint" || paise < 0n) throw new TypeError("Expected non-negative bigint paise");
  const rupees = paise / 100n;
  const fraction = String(paise % 100n).padStart(2, "0");
  return new Intl.NumberFormat("en-IN").format(rupees) + "." + fraction;
}
export function addMoney(...amounts) {
  return amounts.reduce((sum, amount) => {
    if (typeof amount !== "bigint" || amount < 0n) throw new TypeError("Money must be non-negative bigint paise");
    return sum + amount;
  }, 0n);
}