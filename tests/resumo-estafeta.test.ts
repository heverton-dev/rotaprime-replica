import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  abaResumoValida,
  agregarCustos,
  agregarPonto,
  agregarRecibos,
  agregarRotas,
  filtrarRecibos,
  filtrarRotas,
  formatarHoras,
  mesesDisponiveis,
  rotuloMes,
  validarDataCusto,
} from "../src/lib/resumo/resumoEstafeta.ts";

describe("abaResumoValida", () => {
  it("aceita as quatro abas e cai em «rotas» para o resto", () => {
    assert.equal(abaResumoValida("custos"), "custos");
    assert.equal(abaResumoValida("recibos"), "recibos");
    assert.equal(abaResumoValida("xyz"), "rotas");
    assert.equal(abaResumoValida(undefined), "rotas");
  });
});

describe("agregarRotas / filtrarRotas", () => {
  const rotas = [
    { id: "r1", nome: "A", data: "2026-09-27", valor_por_parada: "2.5", estado: "concluida" },
    { id: "r2", nome: "B", data: "2026-09-28", valor_por_parada: 2, estado: "em_curso" },
  ];
  const paradas = [
    { route_id: "r1", estado: "concluida" },
    { route_id: "r1", estado: "concluida" },
    { route_id: "r1", estado: "insucesso" },
    { route_id: "r2", estado: "pendente" },
  ];

  it("soma paradas, insucessos e ganho por rota", () => {
    const a = agregarRotas(rotas, paradas);
    assert.equal(a.totalParadas, 4);
    assert.equal(a.concluidas, 2);
    assert.equal(a.insucessos, 1);
    assert.equal(a.ganho, 5);
    assert.equal(a.porRota[1]!.valor, 0);
  });

  it("filtra concluídas e com insucesso", () => {
    const { porRota } = agregarRotas(rotas, paradas);
    assert.deepEqual(filtrarRotas(porRota, "concluida").map((r) => r.id), ["r1"]);
    assert.deepEqual(filtrarRotas(porRota, "com_insucesso").map((r) => r.id), ["r1"]);
    assert.equal(filtrarRotas(porRota, "todas").length, 2);
  });
});

describe("agregarPonto", () => {
  it("desconta pausas fechadas e só conta dias com início e fim", () => {
    const a = agregarPonto([
      { tipo: "checkin", created_at: "2026-09-27T08:00:00" },
      { tipo: "pausa_inicio", created_at: "2026-09-27T12:00:00" },
      { tipo: "pausa_fim", created_at: "2026-09-27T13:00:00" },
      { tipo: "checkout", created_at: "2026-09-27T17:00:00" },
      { tipo: "checkin", created_at: "2026-09-28T08:00:00" },
    ]);
    assert.equal(a.dias, 2);
    assert.equal(a.diasCompletos, 1);
    assert.equal(a.minutos, 8 * 60);
    assert.equal(a.pausas, 1);
    assert.equal(formatarHoras(a.minutos), "8h00");
  });

  it("devolve zeros sem marcações", () => {
    assert.deepEqual(agregarPonto([]), { dias: 0, diasCompletos: 0, minutos: 0, pausas: 0, registos: 0 });
  });
});

describe("agregarCustos", () => {
  it("separa por reembolsar, reembolsado e por conta", () => {
    const a = agregarCustos([
      { valor: 10, estado: "pendente", reembolsavel: true },
      { valor: 5, estado: "aprovado", reembolsavel: true },
      { valor: 20, estado: "pago", reembolsavel: true },
      { valor: 3, estado: "pendente", reembolsavel: false },
    ]);
    assert.equal(a.total, 38);
    assert.equal(a.porReembolsar, 15);
    assert.equal(a.nPorReembolsar, 2);
    assert.equal(a.reembolsado, 20);
    assert.equal(a.porConta, 3);
  });
});

describe("validarDataCusto", () => {
  const hoje = "2026-09-28";

  it("aceita hoje", () => {
    assert.equal(validarDataCusto(hoje, hoje, false), null);
  });

  it("bloqueia datas anteriores sem autorização da empresa", () => {
    assert.match(validarDataCusto("2026-09-27", hoje, false) ?? "", /autorização da empresa/);
  });

  it("aceita datas anteriores com autorização", () => {
    assert.equal(validarDataCusto("2026-09-01", hoje, true), null);
  });

  it("bloqueia datas futuras mesmo com autorização", () => {
    assert.match(validarDataCusto("2026-09-29", hoje, true) ?? "", /futura/);
  });

  it("bloqueia datas mal formadas", () => {
    assert.equal(validarDataCusto("", hoje, true), "Indique a data.");
    assert.equal(validarDataCusto("28/09/2026", hoje, true), "Indique a data.");
  });
});

describe("recibos", () => {
  const recibos = [
    { periodo_inicio: "2026-08-01", periodo_fim: "2026-08-31", valor_total: "300", data_pagamento: "2026-09-05" },
    { periodo_inicio: "2026-09-01", periodo_fim: "2026-09-30", valor_total: 250, data_pagamento: null },
    { periodo_inicio: "2026-07-01", periodo_fim: "2026-07-31", valor_total: 100, data_pagamento: "2026-08-05" },
  ];

  it("lista os meses do mais recente para o mais antigo", () => {
    assert.deepEqual(mesesDisponiveis(recibos), ["2026-09", "2026-08", "2026-07"]);
    assert.equal(rotuloMes("2026-09"), "Setembro 2026");
  });

  it("filtra por mês e por estado de pagamento", () => {
    assert.equal(filtrarRecibos(recibos, "2026-08", "todos").length, 1);
    assert.equal(filtrarRecibos(recibos, "todos", "pago").length, 2);
    assert.equal(filtrarRecibos(recibos, "todos", "processamento").length, 1);
    assert.equal(filtrarRecibos(recibos, "2026-09", "pago").length, 0);
  });

  it("soma total, pago e pendente", () => {
    assert.deepEqual(agregarRecibos(recibos), { total: 650, pago: 400, pendente: 250, n: 3, nPagos: 2 });
  });
});
