import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  calcularKpisPainel,
  type RotaPainel,
  type ParadaPainel,
  type CustoPainel,
} from "../src/lib/painel";

const CAMINHO_DASHBOARD = "src/routes/_authenticated/dashboard.tsx";

const ROTAS: RotaPainel[] = [
  {
    id: "r1",
    nome: "Rota Sintra Matinal",
    data: "2026-09-29",
    estado: "em_curso",
    estafeta_id: "user-1",
    vehicle_id: "v-1",
    valor_por_parada: 2,
  },
  {
    id: "r2",
    nome: "Rota Cascais Tarde",
    data: "2026-09-29",
    estado: "em_curso",
    estafeta_id: "user-2",
    vehicle_id: "v-2",
    valor_por_parada: 2,
  },
];

const PARADAS: ParadaPainel[] = [
  { id: "s1", route_id: "r1", ordem: 1, cliente: "Cli A", morada: "Rua A", estado: "concluida" },
  { id: "s2", route_id: "r2", ordem: 1, cliente: "Cli B", morada: "Rua B", estado: "concluida" },
];

const CUSTOS: CustoPainel[] = [
  { id: "c1", valor: 25, route_id: "r1", estado: "aprovado" },
  { id: "c2", valor: 40, route_id: "r2", estado: "aprovado" },
  { id: "c3", valor: 99, route_id: "r2", estado: "rejeitado" },
];

describe("A-006: contagem de despesas acompanha o filtro aplicado ao total", () => {
  it("expõe a contagem de despesas válidas na agregação do painel", () => {
    const res = calcularKpisPainel(ROTAS, PARADAS, CUSTOS, [], { estafetaId: "user-1" });

    assert.equal(
      res.totalDespesas,
      1,
      "com filtro de estafeta, só a despesa da rota filtrada entra na contagem",
    );
    assert.equal(res.totalCustos, 25, "o valor do cartão e a contagem usam a mesma base filtrada");
    assert.notEqual(
      res.totalDespesas,
      CUSTOS.length,
      "a contagem não pode ignorar o filtro (seria o defeito A-006)",
    );
  });

  it("sem filtro, a contagem devolve todas as despesas válidas do período", () => {
    const res = calcularKpisPainel(ROTAS, PARADAS, CUSTOS, [], {});

    assert.equal(res.totalDespesas, 2, "apenas a despesa rejeitada fica de fora da contagem");
    assert.equal(res.totalCustos, 65);
  });

  it("o contexto do cartão de custos usa a contagem filtrada, não o total bruto da consulta", () => {
    const fonte = readFileSync(CAMINHO_DASHBOARD, "utf8");
    const linhas = fonte.split("\n").filter((linha) => linha.includes("despesas registadas"));

    assert.equal(linhas.length, 1, "o contexto 'despesas registadas' deve existir uma única vez");
    assert.ok(
      linhas[0].includes("kpis.totalDespesas"),
      "o contexto deve usar a contagem filtrada exposta por calcularKpisPainel",
    );
    assert.ok(
      !fonte.includes("(custos.data ?? []).length"),
      "o painel não deve voltar a contar a consulta bruta (custos.data)",
    );
  });
});
