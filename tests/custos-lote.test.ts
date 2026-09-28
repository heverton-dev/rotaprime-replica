import { describe, it } from "node:test";
import assert from "node:assert/strict";

interface CustoItem {
  id: string;
  estado: "pendente" | "aprovado" | "rejeitado";
  motivoRejeicao?: string;
}

function processarAprovacaoLote(custos: CustoItem[], idsSelecionados: string[]): CustoItem[] {
  const idsSet = new Set(idsSelecionados);
  return custos.map((c) => {
    if (idsSet.has(c.id)) {
      return { ...c, estado: "aprovado" as const };
    }
    return c;
  });
}

function processarRejeicaoLote(
  custos: CustoItem[],
  idsSelecionados: string[],
  motivo: string,
): CustoItem[] {
  if (!motivo || !motivo.trim()) {
    throw new Error("Justificativa obrigatória para rejeição de custos.");
  }
  const idsSet = new Set(idsSelecionados);
  return custos.map((c) => {
    if (idsSet.has(c.id)) {
      return { ...c, estado: "rejeitado" as const, motivoRejeicao: motivo.trim() };
    }
    return c;
  });
}

describe("TICKET-23: Aprovação e Rejeição em Lote com Justificativa", () => {
  const dadosIniciais: CustoItem[] = [
    { id: "c1", estado: "pendente" },
    { id: "c2", estado: "pendente" },
    { id: "c3", estado: "pendente" },
  ];

  it("aprova múltiplos custos selecionados", () => {
    const res = processarAprovacaoLote(dadosIniciais, ["c1", "c3"]);
    assert.equal(res.find((c) => c.id === "c1")?.estado, "aprovado");
    assert.equal(res.find((c) => c.id === "c2")?.estado, "pendente");
    assert.equal(res.find((c) => c.id === "c3")?.estado, "aprovado");
  });

  it("rejeita múltiplos custos exigindo justificativa", () => {
    const res = processarRejeicaoLote(dadosIniciais, ["c2"], "Comprovativo ilegível");
    assert.equal(res.find((c) => c.id === "c2")?.estado, "rejeitado");
    assert.equal(res.find((c) => c.id === "c2")?.motivoRejeicao, "Comprovativo ilegível");
  });

  it("bloqueia rejeição se a justificativa for vazia", () => {
    assert.throws(
      () => processarRejeicaoLote(dadosIniciais, ["c1"], ""),
      /Justificativa obrigatória/,
    );
  });
});
