import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  contarCustosPorFiltro,
  filtrarCustosPorEstado,
} from "../src/lib/financeiro/filtroCustosEstafeta.ts";

const lista = [
  { id: "1", estado: "pendente" },
  { id: "2", estado: "aprovado" },
  { id: "3", estado: "pago" },
  { id: "4", estado: "rejeitado" },
  { id: "5", estado: "pago" },
];

describe("filtrarCustosPorEstado", () => {
  it("«Em aberto» junta por aprovar e aprovado", () => {
    assert.deepEqual(filtrarCustosPorEstado(lista, "aberto").map((c) => c.id), ["1", "2"]);
  });

  it("«Todos» e filtros desconhecidos devolvem a lista inteira", () => {
    assert.equal(filtrarCustosPorEstado(lista, "todos").length, 5);
    assert.equal(filtrarCustosPorEstado(lista, "xyz").length, 5);
  });

  it("filtra pagos e rejeitados", () => {
    assert.deepEqual(filtrarCustosPorEstado(lista, "pago").map((c) => c.id), ["3", "5"]);
    assert.deepEqual(filtrarCustosPorEstado(lista, "rejeitado").map((c) => c.id), ["4"]);
  });
});

describe("contarCustosPorFiltro", () => {
  it("conta cada filtro", () => {
    assert.deepEqual(contarCustosPorFiltro(lista), { todos: 5, aberto: 2, pago: 2, rejeitado: 1 });
  });

  it("devolve zeros numa lista vazia", () => {
    assert.deepEqual(contarCustosPorFiltro([]), { todos: 0, aberto: 0, pago: 0, rejeitado: 0 });
  });
});
