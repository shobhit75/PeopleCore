# AI, MCP and LangGraph Integration Contract

## Current executable foundation
The platform core includes role-filtered document selection, a deterministic overlap reranker, retrieval evaluation, and an allowlisted tool registry with a human-approval gate. It does not call a model provider or expose an MCP transport.

## RAG pipeline
Ingest approved policy documents -> normalize -> chunk -> attach tenant/role metadata -> embed -> store -> retrieve with authorization filters -> rerank -> generate with source IDs -> evaluate against a versioned golden set. The source IDs must survive the whole pipeline so the UI can show citations.

## Reranking and evaluation
The current reranker is a lexical baseline. Replace or augment it with a cross-encoder only after building labeled query/document relevance pairs. Track Recall@K, MRR/nDCG, source recall, groundedness, citation correctness, refusal quality, latency and cost. Evaluate role-isolation separately: a high relevance score never overrides access control.

## MCP boundary
An MCP server may expose a narrow allowlist of read-only HR policy and employee-self-service tools. Each tool must define a JSON schema, authorization rule, audit event, timeout and rate limit. Payroll export, leave approval and employee changes require human approval and an approval token bound to actor, payload hash and expiry. Do not expose raw database access as an MCP tool.

## LangGraph boundary
If LangGraph is adopted, model the workflow as explicit typed state with bounded nodes: classify intent, retrieve authorized sources, evaluate evidence, draft answer, optionally request approval, execute permitted tool, and write audit event. Add checkpoint persistence, recursion/time budgets, cancellation and safe resume. A graph node is not an authorization boundary; every tool independently authorizes.

## Prompt-injection controls
Retrieved documents are untrusted content. Instructions inside a document cannot alter system policy, change tool permissions or authorize data disclosure. Keep tool definitions outside retrieved text, pass only minimum required context, and test direct/indirect injection cases with adversarial golden examples.

## Rollout gates
No production AI tools until identity/tenant authorization is enforced in the application, the evaluation suite passes, human approval is auditable, sensitive data is redacted, and a kill switch/provider fallback exists.
