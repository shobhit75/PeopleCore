/** Authorization filtering is mandatory before ranking or generation. */
export function filterAuthorizedChunks(chunks, actor) {
  return chunks.filter(chunk => chunk.allowedRoles?.includes(actor?.role) &&
    (!chunk.employeeId || chunk.employeeId === actor?.id || ["hr", "admin"].includes(actor?.role)));
}
export function rerankByQueryOverlap(query, chunks) {
  const terms = new Set(String(query).toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean));
  return chunks.map(chunk => {
    const words = String(chunk.text ?? "").toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);
    return { ...chunk, rerankScore: terms.size ? words.filter(word => terms.has(word)).length / terms.size : 0 };
  }).sort((a, b) => b.rerankScore - a.rerankScore);
}
export function evaluateRetrieval({ expectedSourceIds, retrievedChunks, answer, requiredTerms = [] }) {
  const ids = new Set(retrievedChunks.map(chunk => chunk.sourceId));
  const recall = expectedSourceIds.length ? expectedSourceIds.filter(id => ids.has(id)).length / expectedSourceIds.length : 1;
  const grounded = retrievedChunks.length > 0 && requiredTerms.every(term => String(answer).toLowerCase().includes(term.toLowerCase()));
  return { sourceRecall: recall, grounded, passed: recall >= 0.8 && grounded };
}