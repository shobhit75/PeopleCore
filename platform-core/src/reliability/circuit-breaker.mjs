export class CircuitBreaker {
  #state = "closed"; #failures = 0; #openedAt = 0;
  constructor({ failureThreshold = 5, resetTimeoutMs = 15000, now = () => Date.now() } = {}) {
    if (failureThreshold < 1 || resetTimeoutMs < 1) throw new RangeError("Invalid circuit breaker configuration");
    this.failureThreshold = failureThreshold; this.resetTimeoutMs = resetTimeoutMs; this.now = now;
  }
  get state() { return this.#state; }
  async execute(operation) {
    if (this.#state === "open") {
      if (this.now() - this.#openedAt < this.resetTimeoutMs) throw Object.assign(new Error("Circuit is open"), { code: "CIRCUIT_OPEN" });
      this.#state = "half-open";
    }
    try { const result = await operation(); this.#failures = 0; this.#state = "closed"; return result; }
    catch (error) {
      this.#failures += 1;
      if (this.#state === "half-open" || this.#failures >= this.failureThreshold) { this.#state = "open"; this.#openedAt = this.now(); }
      throw error;
    }
  }
}