import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { type IncidenteOperacional } from "../src/components/dashboard/IncidentesTicker.tsx";
import { gerarIncidentesPainel, type ParadaPainel } from "../src/lib/painel";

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

  it("A-009: gera incidentes operacionais a partir de paradas com insucesso e atrasos SLA", () => {
    const paradas: ParadaPainel[] = [
      {
        id: "p1",
        route_id: "r1",
        ordem: 10,
        cliente: "Hospital Central",
        morada: "Av. da Liberdade 100",
        estado: "insucesso",
        concluida_em: "2026-09-29T10:15:00Z",
      },
      {
        id: "p2",
        route_id: "r1",
        ordem: 11,
        cliente: "Farmácia Boa",
        morada: "Rua do Ouro 5",
        estado: "concluida",
      },
    ];

    const emAtraso = [
      {
        id: "p3",
        route_id: "r2",
        ordem: 4,
        cliente: "Escritório X",
        morada: "Praça do Comércio",
        estado: "em_curso",
        iniciada_em: "2026-09-29T10:00:00Z",
        minutosNoLocal: 18,
      },
    ];

    const incidentes = gerarIncidentesPainel(paradas, emAtraso);
    assert.equal(incidentes.length, 2);

    const ins = incidentes.find((i) => i.tipo === "insucesso");
    assert.ok(ins);
    assert.equal(ins?.paradaId, "p1");
    assert.match(ins?.titulo ?? "", /Hospital Central/);

    const sla = incidentes.find((i) => i.tipo === "sla_atraso");
    assert.ok(sla);
    assert.equal(sla?.paradaId, "p3");
    assert.match(sla?.detalhe ?? "", /18 min no local/);
  });
});
