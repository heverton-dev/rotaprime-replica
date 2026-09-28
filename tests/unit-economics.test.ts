import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calcularMargemParada,
  analisarUnitEconomicsRota,
  CUSTOS_OPERACIONAIS_PADRAO,
} from "../src/lib/routing/unit-economics.ts";

describe("TICKET-09: Unit Economics e Margem Líquida por Parada", () => {
  it("calcula margem positiva para parada densa de curta distância", () => {
    // Parada a 0.5 km com 2 min de trânsito recebendo 2.00€
    const resultado = calcularMargemParada({
      ordem: 1,
      cliente: "Cliente Urbano",
      valorRecebido: 2.0,
      distanciaKm: 0.5,
      tempoDeslocamentoMin: 2,
    });

    assert.equal(resultado.receita, 2.0);
    assert.ok(resultado.custoTotal < 1.5);
    assert.ok(resultado.margemLiquida > 0.5);
    assert.ok(resultado.classificacao === "alta" || resultado.classificacao === "media");
  });

  it("detecta parada com prejuízo quando custo de deslocamento excede a receita", () => {
    // Parada isolada a 15 km com 25 min de trânsito recebendo apenas 2.00€
    const resultado = calcularMargemParada({
      ordem: 2,
      cliente: "Cliente Rural Isolado",
      valorRecebido: 2.0,
      distanciaKm: 15.0,
      tempoDeslocamentoMin: 25,
    });

    assert.equal(resultado.receita, 2.0);
    assert.ok(resultado.custoTotal > 5.0);
    assert.ok(resultado.margemLiquida < 0);
    assert.equal(resultado.classificacao, "prejuizo");
  });

  it("consolida resumo econômico de uma rota completa identificando pontos críticos", () => {
    const paradasMock = [
      { ordem: 1, cliente: "Loja A", distanciaKm: 0.8 },
      { ordem: 2, cliente: "Loja B", distanciaKm: 1.2 },
      { ordem: 3, cliente: "Residência Distante", distanciaKm: 18.0 },
    ];

    const resumo = analisarUnitEconomicsRota(paradasMock, 2.2);

    assert.equal(resumo.totalParadas, 3);
    assert.equal(resumo.receitaTotal, 6.6);
    assert.equal(resumo.paradasComPrejuizo, 1);
    assert.ok(resumo.custoTotalOperacional > 0);
  });
});
