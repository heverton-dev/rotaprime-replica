import { describe, it } from "node:test";
import assert from "node:assert/strict";

interface ParadaOrdem {
  id: string;
  ordem: number;
  cliente: string;
}

function reordenarListaParadas(
  paradas: ParadaOrdem[],
  deIndex: number,
  paraIndex: number,
): ParadaOrdem[] {
  if (deIndex === paraIndex || deIndex < 0 || paraIndex < 0 || deIndex >= paradas.length || paraIndex >= paradas.length) {
    return paradas;
  }
  const copia = [...paradas];
  const [removido] = copia.splice(deIndex, 1);
  copia.splice(paraIndex, 0, removido!);
  return copia.map((p, idx) => ({ ...p, ordem: idx + 1 }));
}

describe("TICKET-25: Reordenamento Visual e Otimizador de Rota", () => {
  const lista: ParadaOrdem[] = [
    { id: "p1", ordem: 1, cliente: "Cliente A" },
    { id: "p2", ordem: 2, cliente: "Cliente B" },
    { id: "p3", ordem: 3, cliente: "Cliente C" },
  ];

  it("move a última parada para a primeira posição e atualiza as ordens 1-indexed", () => {
    const res = reordenarListaParadas(lista, 2, 0); // p3 vai para o topo
    assert.equal(res[0]?.id, "p3");
    assert.equal(res[0]?.ordem, 1);
    assert.equal(res[1]?.id, "p1");
    assert.equal(res[1]?.ordem, 2);
    assert.equal(res[2]?.id, "p2");
    assert.equal(res[2]?.ordem, 3);
  });

  it("não altera quando índices são idênticos ou inválidos", () => {
    const res = reordenarListaParadas(lista, 1, 1);
    assert.deepEqual(res, lista);

    const invalido = reordenarListaParadas(lista, -1, 5);
    assert.deepEqual(invalido, lista);
  });
});
