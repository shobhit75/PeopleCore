import http from "k6/http";
import { check, sleep } from "k6";
const baseUrl = __ENV.PEOPLECORE_BASE_URL;
if (!baseUrl) throw new Error("Set PEOPLECORE_BASE_URL to a test deployment URL");
export const options = { vus: 5, duration: "30s", thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<800"] } };
export default function () {
  const response = http.get(baseUrl + "/health", { tags: { endpoint: "health" } });
  check(response, { "health endpoint returns 200": r => r.status === 200, "health response is JSON": r => String(r.headers["Content-Type"] || "").includes("application/json") });
  sleep(1);
}