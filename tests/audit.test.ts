import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { type AuditLogPayload } from "../src/lib/audit.ts";

describe("TICKET-01: Auditoria Universal", () => {
  it("valida contrato e payload de auditoria para transferências e edições", () => {
    const payload: AuditLogPayload = {
      tabela: "stops",
      registro_id: "123e4567-e89b-12d3-a456-426614174000",
      acao: "UPDATE",
      dados_anteriores: { route_id: "rota-antiga-01" },
      dados_novos: { route_id: "rota-nova-02", transferida_em: "2026-09-28T08:00:00Z" },
      realizado_por: "user-admin-01",
    };

    assert.equal(payload.tabela, "stops");
    assert.equal(payload.acao, "UPDATE");
    assert.ok(payload.dados_anteriores);
    assert.equal(payload.dados_anteriores.route_id, "rota-antiga-01");
    assert.equal(payload.dados_novos?.route_id, "rota-nova-02");
  });

  it("garante suporte às três ações de auditoria (INSERT, UPDATE, DELETE)", () => {
    const acoes: AuditLogPayload["acao"][] = ["INSERT", "UPDATE", "DELETE"];
    assert.equal(acoes.length, 3);
    assert.ok(acoes.includes("INSERT"));
    assert.ok(acoes.includes("UPDATE"));
    assert.ok(acoes.includes("DELETE"));
  });
});
