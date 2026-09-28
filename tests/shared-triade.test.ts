import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  TAMANHOS_PAGINA,
  periodoRapido,
  textoPeriodo,
  hojeISO,
  PERIODOS_RAPIDOS,
} from "../src/shared/index.ts";

describe("TICKET-04: Testes Unitários da Tríade Ergonômica Shared", () => {
  it("valida tamanhos canônicos de página da Tríade", () => {
    assert.deepEqual([...TAMANHOS_PAGINA], [10, 25]);
    assert.equal(TAMANHOS_PAGINA[0], 10);
    assert.equal(TAMANHOS_PAGINA[1], 25);
  });

  it("calcula datas de período rápido corretamente", () => {
    const hoje = hojeISO();
    assert.match(hoje, /^\d{4}-\d{2}-\d{2}$/);

    const periodoHoje = periodoRapido("hoje");
    assert.equal(periodoHoje.inicio, hoje);
    assert.equal(periodoHoje.fim, hoje);

    const mes = periodoRapido("mes");
    assert.ok(mes.inicio <= mes.fim);
    assert.equal(mes.inicio.slice(8, 10), "01");

    const seteDias = periodoRapido("7dias");
    assert.ok(seteDias.inicio <= seteDias.fim);
  });

  it("formata texto do período de forma inteligível", () => {
    const textoHoje = textoPeriodo(periodoRapido("hoje"));
    assert.ok(textoHoje.length > 0);

    const textoMes = textoPeriodo(periodoRapido("mes"));
    assert.ok(textoMes.length > 0);
  });

  it("valida lógica matemática de paginação independente de UI", () => {
    const totalItens = 105;
    const tamanhoPagina = 25;
    const totalPaginas = Math.ceil(totalItens / tamanhoPagina);
    assert.equal(totalPaginas, 5);

    const paginaAtual = 2; // base 1
    const inicioSlice = (paginaAtual - 1) * tamanhoPagina;
    const fimSlice = Math.min(inicioSlice + tamanhoPagina, totalItens);

    assert.equal(inicioSlice, 25);
    assert.equal(fimSlice, 50);
  });

  it("valida atalhos de períodos rápidos suportados", () => {
    const ids = PERIODOS_RAPIDOS.map((p) => p.id);
    assert.deepEqual(ids, ["hoje", "7dias", "30dias", "mes", "mes_anterior"]);
  });
});
