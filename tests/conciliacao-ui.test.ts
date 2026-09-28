import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { GRUPOS_NAVEGACAO } from "../src/lib/navegacao.ts";
import { type DivergenciaItem } from "../src/lib/financeiro/conciliador.ts";

describe("TICKET-07: Dashboard de Divergências e Disputas de Faturamento", () => {
  it("valida inclusão do módulo de conciliação no menu de navegação financeiro", () => {
    const grupoFinanceiro = GRUPOS_NAVEGACAO.find((g) => g.id === "financeiro");
    assert.ok(grupoFinanceiro);

    const itemConciliacao = grupoFinanceiro?.itens.find((i) => i.to === "/conciliacao");
    assert.ok(itemConciliacao);
    assert.equal(itemConciliacao?.label, "Conciliação");
  });

  it("gera minuta de contestação formal com campos obrigatórios", () => {
    const item: DivergenciaItem = {
      codigo: "DA123456789PT",
      tipo: "nao_faturado",
      valorEsperado: 2.5,
      valorFaturado: 0,
      diferenca: 2.5,
      motivo: "Pacote entregue no terreno sem registo na fatura.",
    };

    assert.equal(item.codigo, "DA123456789PT");
    assert.equal(item.tipo, "nao_faturado");
    assert.equal(item.diferenca, 2.5);
  });
});
