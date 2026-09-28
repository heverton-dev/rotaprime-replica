import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calcularMetricasCapitalDivergencias } from "../src/lib/financeiro/metricasCapital.ts";
import { type DivergenciaItem } from "../src/lib/financeiro/conciliador.ts";

describe("TICKET-22: KPI de Eficiência de Cobrança e Capital Retido", () => {
  it("calcula capital retido e maior discrepância com precisão", () => {
    const divergencias: DivergenciaItem[] = [
      {
        codigo: "PKG-01",
        tipo: "nao_faturado",
        valorEsperado: 2.5,
        valorFaturado: 0,
        diferenca: 2.5,
      },
      {
        codigo: "PKG-02",
        tipo: "penalidade_aplicada",
        valorEsperado: 2.0,
        valorFaturado: 2.0,
        diferenca: 15.0, // penalização pesada
      },
      {
        codigo: "PKG-03",
        tipo: "valor_divergente",
        valorEsperado: 3.0,
        valorFaturado: 2.0,
        diferenca: 1.0,
      },
    ];

    const metricas = calcularMetricasCapitalDivergencias(divergencias, 100.0);

    assert.equal(metricas.capitalRetido, 18.5);
    assert.equal(metricas.totalCasos, 3);
    assert.equal(metricas.maiorDiscrepancia?.codigo, "PKG-02");
    assert.equal(metricas.maiorDiscrepancia?.diferenca, 15.0);
    assert.equal(metricas.taxaRiscoPercentual, 19); // 18.5 / 100 rounded
    assert.equal(metricas.eficienciaCobrancaPercentual, 81);
    assert.equal(metricas.contagemPorTipo.nao_faturado, 1);
    assert.equal(metricas.contagemPorTipo.penalidade_aplicada, 1);
  });

  it("retorna 100% de eficiência quando não há divergências", () => {
    const metricas = calcularMetricasCapitalDivergencias([], 500.0);
    assert.equal(metricas.capitalRetido, 0);
    assert.equal(metricas.eficienciaCobrancaPercentual, 100);
    assert.equal(metricas.maiorDiscrepancia, null);
  });
});
