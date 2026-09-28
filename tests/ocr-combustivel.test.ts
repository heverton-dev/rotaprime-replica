import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extrairDadosTalaoTexto } from "../src/lib/ocr/combustivelParser.ts";

describe("TICKET-16: OCR e Parser Heurístico de Talões de Combustível", () => {
  it("extrai dados de talão GALP com sucesso", () => {
    const textoGalp = `
      PETROGAL S.A. - POSTO GALP SEIXAL
      NIF: 500123456
      DATA: 28/09/2026 14:15:30
      ---------------------------------
      GASOLEO SIMPLES
      LITROS: 35,40 L
      PRECO / L: 1,599 EUR
      ---------------------------------
      TOTAL EUR: 56,60
      OBRIGADO PELA PREFERENCIA
    `;

    const dados = extrairDadosTalaoTexto(textoGalp);
    assert.equal(dados.marcaPosto, "Galp");
    assert.equal(dados.nifPosto, "500123456");
    assert.equal(dados.dataIso, "2026-09-28");
    assert.equal(dados.litros, 35.4);
    assert.equal(dados.valorTotal, 56.6);
    assert.ok(dados.confianca >= 0.8);
  });

  it("extrai dados de talão REPSOL com formato alternativo", () => {
    const textoRepsol = `
      REPSOL PORTUGUESA PETROLEOS SA
      NIPC: 502987654
      25-09-2026
      GASOLINA 95
      QUANTIDADE: 20,00 L
      VALOR TOTAL: 34,50 EUR
    `;

    const dados = extrairDadosTalaoTexto(textoRepsol);
    assert.equal(dados.marcaPosto, "Repsol");
    assert.equal(dados.nifPosto, "502987654");
    assert.equal(dados.dataIso, "2026-09-25");
    assert.equal(dados.litros, 20);
    assert.equal(dados.valorTotal, 34.5);
  });

  it("retorna objeto seguro e baixa confiança para texto vazio ou ilegível", () => {
    const dados = extrairDadosTalaoTexto("");
    assert.equal(dados.confianca, 0);
    assert.equal(dados.valorTotal, undefined);
  });
});
