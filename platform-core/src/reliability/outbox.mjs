/** claimPending must atomically lease rows; all store operations must be durable. */
export async function dispatchOutboxBatch({ store, publish, limit = 50, maxAttempts = 8 }) {
  const events = await store.claimPending(limit);
  const result = { delivered: 0, retried: 0, deadLettered: 0 };
  for (const event of events) {
    try { await publish(event); await store.markDelivered(event.eventId); result.delivered += 1; }
    catch (error) {
      const attempts = (event.attempts ?? 0) + 1;
      const metadata = { attempts, error: String(error?.message ?? error) };
      if (attempts >= maxAttempts) { await store.moveToDeadLetter(event.eventId, metadata); result.deadLettered += 1; }
      else { await store.markFailed(event.eventId, metadata); result.retried += 1; }
    }
  }
  return result;
}