/** Framework-neutral optimistic mutation helper. Rollback restores the exact prior snapshot. */
export async function runOptimisticMutation({ read, write, apply, persist, reconcile = value => value }) {
  const snapshot = read();
  write(apply(snapshot));
  try {
    const serverValue = await persist();
    const next = reconcile(serverValue, read());
    write(next);
    return { status: "committed", value: next };
  } catch (error) {
    write(snapshot);
    return { status: "rolled_back", error, value: snapshot };
  }
}