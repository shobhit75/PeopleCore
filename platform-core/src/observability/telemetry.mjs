const SENSITIVE = /password|secret|token|authorization|cookie|salary|bank|tax|email|phone|address/i;
function redact(value) {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, SENSITIVE.test(key) ? "[REDACTED]" : redact(item)]));
  return value;
}
export function createLogger({ sink = record => process.stdout.write(JSON.stringify(record) + "\\n"), service = "peoplecore" } = {}) {
  const write = (level, message, attributes) => sink({ timestamp: new Date().toISOString(), level, service, message, ...redact(attributes) });
  return Object.freeze({ info: (message, attrs = {}) => write("info", message, attrs), warn: (message, attrs = {}) => write("warn", message, attrs), error: (message, attrs = {}) => write("error", message, attrs) });
}
/** Adapter port for OpenTelemetry metrics/Prometheus exporters. */
export function createMetricsPort(adapter = { increment() {}, observe() {}, gauge() {} }) {
  return Object.freeze({ increment: (name, value = 1, labels = {}) => adapter.increment(name, value, labels), observe: (name, value, labels = {}) => adapter.observe(name, value, labels), gauge: (name, value, labels = {}) => adapter.gauge(name, value, labels) });
}