import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calcularKpisPainel,
  gerarIncidentesPainel,
  type RotaPainel,
  type ParadaPainel,
  type CustoPainel,
  type VeiculoPainel,
} from "../src/lib/painel";

describe("A-009 / A-003 / A-005 / A-011: Agregação pura do Painel de Controlo", () => {
  it("A-011: retorna SLA cumprido e permanência média como null quando não há amostra", () => {
    const res = calcularKpisPainel([], [], [], [], {});
    assert.equal(res.totalParadas, 0);
    assert.equal(res.concluidas, 0);
    assert.equal(res.slaCumprido, null);
    assert.equal(res.permanenciaMedia, null);
    assert.equal(res.proventos, 0);
    assert.equal(res.totalCustos, 0);
    assert.equal(res.resultadoLiquido, 0);
  });

  it("A-003: ignora custos rejeitados na soma financeira", () => {
    const rotas: RotaPainel[] = [
      { id: "r1", nome: "Rota 1", data: "2026-09-29", estado: "concluida", valor_por_parada: 2.5 },
    ];
    const paradas: ParadaPainel[] = [
      {
        id: "s1",
        route_id: "r1",
        ordem: 1,
        cliente: "Cli 1",
        morada: "Rua A",
        estado: "concluida",
      },
    ];
    const custos: CustoPainel[] = [
      { id: "c1", valor: 50, estado: "aprovado" },
      { id: "c2", valor: 100, estado: "rejeitado" },
      { id: "c3", valor: 20, estado: "pago" },
    ];

    const res = calcularKpisPainel(rotas, paradas, custos, [], {});
    assert.equal(res.proventos, 2.5);
    // Deve somar apenas 50 + 20 = 70 (rejeitado de 100 ignorado)
    assert.equal(res.totalCustos, 70);
    assert.equal(res.resultadoLiquido, 2.5 - 70);
  });

  it("A-005: filtra custos por rota quando filtro de rota está ativo", () => {
    const rotas: RotaPainel[] = [
      {
        id: "r1",
        nome: "Rota Centro",
        data: "2026-09-29",
        estado: "em_curso",
        valor_por_parada: 3,
      },
      { id: "r2", nome: "Rota Norte", data: "2026-09-29", estado: "em_curso", valor_por_parada: 3 },
    ];
    const paradas: ParadaPainel[] = [
      {
        id: "s1",
        route_id: "r1",
        ordem: 1,
        cliente: "Cli 1",
        morada: "Rua 1",
        estado: "concluida",
      },
      {
        id: "s2",
        route_id: "r2",
        ordem: 1,
        cliente: "Cli 2",
        morada: "Rua 2",
        estado: "concluida",
      },
    ];
    const custos: CustoPainel[] = [
      { id: "c1", valor: 15, route_id: "r1", estado: "aprovado" },
      { id: "c2", valor: 80, route_id: "r2", estado: "aprovado" },
    ];

    // Filtrando apenas Rota 1
    const resR1 = calcularKpisPainel(rotas, paradas, custos, [], { rotaId: "r1" });
    assert.equal(resR1.rotasFiltradas.length, 1);
    assert.equal(resR1.proventos, 3);
    assert.equal(resR1.totalCustos, 15);
    assert.equal(resR1.resultadoLiquido, -12);

    // Sem filtro de rota
    const resGeral = calcularKpisPainel(rotas, paradas, custos, [], {});
    assert.equal(resGeral.rotasFiltradas.length, 2);
    assert.equal(resGeral.proventos, 6);
    assert.equal(resGeral.totalCustos, 95);
    assert.equal(resGeral.resultadoLiquido, -89);
  });

  it("calcula SLA cumprido estritamente com paradas concluídas e gera alertas de atraso", () => {
    const rotas: RotaPainel[] = [
      { id: "r1", nome: "Rota A", data: "2026-09-29", estado: "em_curso", valor_por_parada: 2 },
    ];
    const paradas: ParadaPainel[] = [
      // 10 minutos (dentro do SLA <= 12 min)
      {
        id: "s1",
        route_id: "r1",
        ordem: 1,
        cliente: "A",
        morada: "Rua A",
        estado: "concluida",
        iniciada_em: "2026-09-29T10:00:00Z",
        concluida_em: "2026-09-29T10:10:00Z",
      },
      // 20 minutos (fora do SLA > 12 min)
      {
        id: "s2",
        route_id: "r1",
        ordem: 2,
        cliente: "B",
        morada: "Rua B",
        estado: "concluida",
        iniciada_em: "2026-09-29T10:15:00Z",
        concluida_em: "2026-09-29T10:35:00Z",
      },
      // Em curso há 25 minutos (alerta de atraso!)
      {
        id: "s3",
        route_id: "r1",
        ordem: 3,
        cliente: "C",
        morada: "Rua C",
        estado: "em_curso",
        iniciada_em: "2026-09-29T10:40:00Z",
      },
    ];

    const agora = new Date("2026-09-29T11:05:00Z"); // 25 min após s3 iniciar
    const res = calcularKpisPainel(rotas, paradas, [], [], { agora });

    assert.equal(res.concluidas, 2);
    // Permanência média = (10 + 20) / 2 = 15 min
    assert.equal(res.permanenciaMedia, 15);
    // SLA cumprido = 1 de 2 = 50%
    assert.equal(res.slaCumprido, 50);
    // s3 gerou alerta de atraso
    assert.equal(res.emAtraso.length, 1);
    assert.equal(res.emAtraso[0].id, "s3");
    assert.equal(res.emAtraso[0].minutosNoLocal, 25);

    const incidentes = gerarIncidentesPainel(res.paradasFiltradas, res.emAtraso);
    assert.equal(incidentes.length, 1);
    assert.equal(incidentes[0].tipo, "sla_atraso");
    assert.equal(incidentes[0].paradaId, "s3");
  });

  it("filtra rotas e custos por estafetaId, veiculoId e termo de busca", () => {
    const rotas: RotaPainel[] = [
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
    const paradas: ParadaPainel[] = [
      {
        id: "s1",
        route_id: "r1",
        ordem: 1,
        cliente: "Cli A",
        morada: "Rua A",
        estado: "concluida",
      },
      {
        id: "s2",
        route_id: "r2",
        ordem: 1,
        cliente: "Cli B",
        morada: "Rua B",
        estado: "concluida",
      },
    ];
    const custos: CustoPainel[] = [
      { id: "c1", valor: 25, route_id: "r1", estado: "aprovado" },
      { id: "c2", valor: 40, route_id: "r2", estado: "aprovado" },
    ];

    // Filtro por estafeta user-1
    const resEstafeta = calcularKpisPainel(rotas, paradas, custos, [], { estafetaId: "user-1" });
    assert.equal(resEstafeta.rotasFiltradas.length, 1);
    assert.equal(resEstafeta.rotasFiltradas[0].id, "r1");
    assert.equal(resEstafeta.totalCustos, 25);

    // Filtro por veiculo v-2
    const resVeiculo = calcularKpisPainel(rotas, paradas, custos, [], { veiculoId: "v-2" });
    assert.equal(resVeiculo.rotasFiltradas.length, 1);
    assert.equal(resVeiculo.rotasFiltradas[0].id, "r2");
    assert.equal(resVeiculo.totalCustos, 40);

    // Filtro por busca textual
    const resBusca = calcularKpisPainel(rotas, paradas, custos, [], { busca: "sintra" });
    assert.equal(resBusca.rotasFiltradas.length, 1);
    assert.equal(resBusca.rotasFiltradas[0].nome, "Rota Sintra Matinal");
  });

  it("A-001: restringe custos às rotas filtradas quando o filtro de estado está ativo", () => {
    const rotas: RotaPainel[] = [
      { id: "r1", nome: "Rota Ativa", data: "2026-09-29", estado: "em_curso", valor_por_parada: 2 },
      {
        id: "r2",
        nome: "Rota Concluída",
        data: "2026-09-29",
        estado: "concluida",
        valor_por_parada: 2,
      },
    ];
    const paradas: ParadaPainel[] = [
      {
        id: "s1",
        route_id: "r1",
        ordem: 1,
        cliente: "Cli A",
        morada: "Rua A",
        estado: "concluida",
      },
      {
        id: "s2",
        route_id: "r2",
        ordem: 1,
        cliente: "Cli B",
        morada: "Rua B",
        estado: "concluida",
      },
    ];
    const custos: CustoPainel[] = [
      { id: "c1", valor: 25, route_id: "r1", estado: "aprovado" },
      { id: "c2", valor: 40, route_id: "r2", estado: "aprovado" },
    ];

    // Filtro por estado "em_curso": r2 (concluída) deve ser excluída e seu custo c2 não pode entrar no totalCustos
    const res = calcularKpisPainel(rotas, paradas, custos, [], { estado: "em_curso" });
    assert.equal(res.rotasFiltradas.length, 1);
    assert.equal(res.rotasFiltradas[0].id, "r1");
    assert.equal(res.totalCustos, 25);
  });
});
