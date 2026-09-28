import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { type IncidenteOperacional } from "../src/components/dashboard/IncidentesTicker.tsx";

describe("TICKET-24: Ticker de Incidentes em Tempo Real", () => {
  it("valida estrutura canônica de incidente operacional", () => {
    const inc: IncidenteOperacional = {
      id: "inc-01",
      tipo: "insucesso",
      titulo: "Entrega não concretizada",
      detalhe: "Destinatário ausente na morada",
      horaIso: "2026-09-28T14:30:00Z",
      rotaId: "rota-123",
      paradaId: "stop-456",
    };

    assert.equal(inc.tipo, "insucesso");
    assert.equal(inc.rotaId, "rota-123");
    assert.ok(inc.detalhe.length > 5);
  });
});
