import { describe, expect, it } from "vitest";
import { MCP_TOOLS } from "@/lib/studio";

// AGENTS.md: o endpoint MCP é público, só leitura e sem dados pessoais.
describe("MCP público", () => {
  it("expõe só ferramentas de leitura de metadados", () => {
    const permitidas = ["get_spec", "list_routes", "get_schema", "list_events", "get_design_tokens", "get_openapi"];
    expect(MCP_TOOLS.map((t) => t.name).sort()).toEqual([...permitidas].sort());
  });
});
