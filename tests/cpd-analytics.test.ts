import test from "node:test";
import assert from "node:assert/strict";
import {
  calcularCpdRota,
  consolidarCpdFrota,
  type DadosRotaCpd,
} from "../src/lib/analytics/cpdCalculator";

test("TICKET-27: Cálculo de CPD (Cost Per Delivery) e Eficiência de Rota", async (t) => {
  await t.test("calcula CPD unitário, margem e paragens por hora de uma rota", () => {
    const rota: DadosRotaCpd = {
      id: "rota-01",
      nome: "Rota Lisboa Centro",
      data: "2026-09-28",
      entregasConcluidas: 50,
      entregasInsucesso: 2,
      receitaTotal: 125.0, // 50 * 2.50€
      custosOperacionais: 45.0, // 25 combustivel + 20 diaria
      tempoTotalMinutos: 300, // 5 horas
    };

    const metricas = calcularCpdRota(rota);

    // CPD = 45 / 50 = 0.90€ por entrega
    assert.equal(metricas.cpd, 0.90);
    // Margem bruta = 125 - 45 = 80€
    assert.equal(metricas.margemBruta, 80.0);
    // Margem percentual = (80 / 125) * 100 = 64%
    assert.equal(metricas.margemPercentual, 64.0);
    // Paragens por hora = 50 / 5h = 10 paragens/h
    assert.equal(metricas.paragensPorHora, 10.0);
    assert.equal(metricas.rentavel, true);
  });

  await t.test("identifica rota com prejuízo e cpd elevado", () => {
    const rotaPrejuizo: DadosRotaCpd = {
      id: "rota-prejuizo",
      nome: "Rota Sintra Rural",
      data: "2026-09-28",
      entregasConcluidas: 10,
      entregasInsucesso: 5,
      receitaTotal: 25.0,
      custosOperacionais: 50.0,
      tempoTotalMinutos: 240, // 4h
    };

    const metricas = calcularCpdRota(rotaPrejuizo);

    // CPD = 50 / 10 = 5.00€ por entrega
    assert.equal(metricas.cpd, 5.0);
    // Margem = 25 - 50 = -25€
    assert.equal(metricas.margemBruta, -25.0);
    assert.equal(metricas.rentavel, false);
  });

  await t.test("consolida sumário global da frota com cpd médio ponderado", () => {
    const rotas: DadosRotaCpd[] = [
      {
        id: "r1",
        nome: "Rota 1",
        data: "2026-09-28",
        entregasConcluidas: 40,
        entregasInsucesso: 0,
        receitaTotal: 100.0,
        custosOperacionais: 40.0,
        tempoTotalMinutos: 240, // 4h
      },
      {
        id: "r2",
        nome: "Rota 2",
        data: "2026-09-28",
        entregasConcluidas: 60,
        entregasInsucesso: 1,
        receitaTotal: 150.0,
        custosOperacionais: 50.0,
        tempoTotalMinutos: 360, // 6h
      },
    ];

    const { sumario } = consolidarCpdFrota(rotas);

    assert.equal(sumario.totalRotas, 2);
    assert.equal(sumario.totalEntregas, 100);
    assert.equal(sumario.receitaGlobal, 250.0);
    assert.equal(sumario.custoGlobal, 90.0);
    assert.equal(sumario.margemGlobal, 160.0);
    assert.equal(sumario.margemGlobalPercentual, 64.0);
    // CPD médio global = 90 / 100 = 0.90€
    assert.equal(sumario.cpdMedioGlobal, 0.90);
    // 100 paragens / 10h = 10 paragens/h
    assert.equal(sumario.mediaParagensPorHora, 10.0);
    assert.equal(sumario.rotasPrejuizo, 0);
  });
});
