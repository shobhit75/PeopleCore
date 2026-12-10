/** Sequential saga; persist checkpoints and make each step idempotent in production. */
export async function runSaga(steps, initialContext) {
  const completed = []; let context = initialContext;
  try {
    for (const step of steps) { const output = await step.execute(context); completed.push({ step, output }); context = { ...context, [step.name]: output }; }
    return { status: "completed", context };
  } catch (cause) {
    const compensationErrors = [];
    for (const item of completed.reverse()) {
      if (!item.step.compensate) continue;
      try { await item.step.compensate(context, item.output); }
      catch (error) { compensationErrors.push({ step: item.step.name, message: String(error?.message ?? error) }); }
    }
    return { status: compensationErrors.length ? "compensation_failed" : "compensated", cause, compensationErrors };
  }
}