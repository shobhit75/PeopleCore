/** Tool execution is allowlisted, schema-validated and authorized at invocation time. */
export function createToolRegistry({ tools, authorize, requestApproval }) {
  const registry = new Map(tools.map(tool => [tool.name, tool]));
  return Object.freeze({
    names: () => [...registry.keys()],
    async invoke({ name, input, actor, approved = false }) {
      const tool = registry.get(name);
      if (!tool) throw Object.assign(new Error("Tool is not allowlisted"), { code: "TOOL_NOT_ALLOWED" });
      const parsed = tool.validate(input);
      if (!authorize({ actor, tool })) throw Object.assign(new Error("Tool access denied"), { code: "FORBIDDEN" });
      if (tool.requiresApproval && !approved) {
        const approval = await requestApproval({ tool: name, input: parsed, actorId: actor.id });
        return { status: "approval_required", approval };
      }
      if (tool.requiresApproval && approved && !tool.approvalTokenVerifier?.(input.approvalToken, actor)) {
        throw Object.assign(new Error("Valid approval token required"), { code: "APPROVAL_REQUIRED" });
      }
      return { status: "completed", result: await tool.execute(parsed, { actor }) };
    },
  });
}