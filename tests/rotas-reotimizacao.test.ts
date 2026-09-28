import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  alteracoesOrdem,
  escolherOrigem,
  podeMoverParada,
  reotimizarRota,
  type ParadaRota,
} from "../src/lib/routing/reotimizacao.ts";

// Linha aproximadamente leste-oeste em Lisboa: A (oeste) … D (leste).
const A = { lat: 38.71, lng: -9.2 };
const B = { lat: 38.71, lng: -9.17 };
const C = { lat: 38.71, lng: -9.14 };
const D = { lat: 38.71, lng: -9.11 };

function p(id: string, ordem: number, estado: string, c: { lat: number; lng: number } | null): ParadaRota {
  return { id, ordem, estado, lat: c?.lat ?? null, lng: c?.lng ?? null };
}

describe("podeMoverParada", () => {
  const lista = [p("1", 1, "concluida", A), p("2", 2, "insucesso", B), p("3", 3, "pendente", C), p("4", 4, "pendente", D)];

  it("bloqueia mover uma parada concluída ou com insucesso", () => {
    assert.equal(podeMoverParada(lista, 0, 1), false);
    assert.equal(podeMoverParada(lista, 1, 2), false);
  });

  it("bloqueia colocar uma aberta antes de uma fechada", () => {
    assert.equal(podeMoverParada(lista, 2, 1), false);
    assert.equal(podeMoverParada(lista, 3, 0), false);
  });

  it("permite trocar paradas abertas entre si", () => {
    assert.equal(podeMoverParada(lista, 2, 3), true);
    assert.equal(podeMoverParada(lista, 3, 2), true);
  });

  it("rejeita índices fora da lista ou iguais", () => {
    assert.equal(podeMoverParada(lista, 2, 2), false);
    assert.equal(podeMoverParada(lista, 2, 9), false);
    assert.equal(podeMoverParada(lista, -1, 2), false);
  });
});

describe("escolherOrigem", () => {
  const agora = new Date("2026-09-28T12:00:00Z");
  const lista = [p("1", 1, "concluida", B), p("2", 2, "pendente", C)];

  it("usa o GPS como posição atual quando recente", () => {
    const o = escolherOrigem(lista, { ...D, updated_at: "2026-09-28T11:57:00Z" }, agora);
    assert.equal(o.fonte, "gps_atual");
    assert.deepEqual(o.ponto, D);
    assert.equal(o.idadeMin, 3);
  });

  it("usa a última localização captada quando o GPS está desatualizado", () => {
    const o = escolherOrigem(lista, { ...D, updated_at: "2026-09-28T11:20:00Z" }, agora);
    assert.equal(o.fonte, "ultima_localizacao");
    assert.equal(o.idadeMin, 40);
  });

  it("sem GPS, parte da última parada executada", () => {
    const o = escolherOrigem(lista, null, agora);
    assert.equal(o.fonte, "ultima_parada");
    assert.deepEqual(o.ponto, B);
  });

  it("sem GPS nem paradas executadas, não tem origem", () => {
    const o = escolherOrigem([p("2", 1, "pendente", C)], null, agora);
    assert.equal(o.fonte, "sem_origem");
    assert.equal(o.ponto, null);
  });
});

describe("reotimizarRota", () => {
  it("mantém as paradas fechadas à frente, na ordem original", () => {
    const lista = [p("x", 1, "concluida", D), p("y", 2, "insucesso", A), p("a", 3, "pendente", A), p("c", 4, "pendente", C)];
    const nova = reotimizarRota(lista, D);
    assert.deepEqual(nova.map((s) => s.id).slice(0, 2), ["x", "y"]);
  });

  it("ordena as abertas por proximidade a partir da origem", () => {
    const lista = [p("a", 1, "pendente", A), p("b", 2, "pendente", B), p("c", 3, "pendente", C), p("d", 4, "pendente", D)];
    assert.deepEqual(reotimizarRota(lista, D).map((s) => s.id), ["d", "c", "b", "a"]);
    assert.deepEqual(reotimizarRota(lista, A).map((s) => s.id), ["a", "b", "c", "d"]);
  });

  it("envia abertas sem coordenadas para o fim", () => {
    const lista = [p("n", 1, "pendente", null), p("b", 2, "pendente", B), p("a", 3, "pendente", A)];
    assert.deepEqual(reotimizarRota(lista, A).map((s) => s.id), ["a", "b", "n"]);
  });

  it("sem origem, parte da primeira aberta localizada", () => {
    const lista = [p("c", 1, "pendente", C), p("a", 2, "pendente", A), p("d", 3, "pendente", D)];
    assert.deepEqual(reotimizarRota(lista, null).map((s) => s.id), ["c", "d", "a"]);
  });
});

describe("alteracoesOrdem", () => {
  it("devolve apenas as paradas cuja ordem muda", () => {
    const lista = [p("a", 1, "concluida", A), p("c", 2, "pendente", C), p("b", 3, "pendente", B)];
    const nova = reotimizarRota(lista, A);
    assert.deepEqual(alteracoesOrdem(nova), [
      { id: "b", ordem: 2, anterior: 3 },
      { id: "c", ordem: 3, anterior: 2 },
    ]);
  });
});
