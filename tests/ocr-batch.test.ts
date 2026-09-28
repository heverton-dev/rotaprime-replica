import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extrairDadosEtiqueta } from "../src/lib/ocr/parser.ts";

describe("TICKET-02: OCR de Etiquetas e Reconhecimento Logístico", () => {
  it("extrai corretamente etiqueta no padrão CTT Expresso", () => {
    const textoMock = `
      CTT EXPRESSO
      Objeto: DA123456789PT
      Destinatário: João Manuel dos Santos
      Rua dos Lusíadas, 45, 2º Esq
      1200-109 LISBOA
    `;

    const dados = extrairDadosEtiqueta(textoMock);
    assert.equal(dados.transportadora, "CTT");
    assert.equal(dados.codigo, "DA123456789PT");
    assert.equal(dados.codigoPostal, "1200-109");
    assert.ok(dados.cliente?.includes("João Manuel"));
    assert.ok(dados.morada?.includes("Rua dos Lusíadas"));
  });

  it("extrai corretamente etiqueta no padrão DPD / Chronopost", () => {
    const textoMock = `
      DPD PORTUGAL
      Tracking: 09876543210123
      Destinatário: Maria Oliveira
      Avenida da Liberdade 100
      1250-142 Lisboa
    `;

    const dados = extrairDadosEtiqueta(textoMock);
    assert.equal(dados.transportadora, "DPD");
    assert.equal(dados.codigo, "09876543210123");
    assert.equal(dados.codigoPostal, "1250-142");
    assert.ok(dados.cliente?.includes("Maria Oliveira"));
  });

  it("extrai corretamente etiqueta Paack", () => {
    const textoMock = `
      PAACK LOGISTICS
      ID: PK-9988776655
      Cliente: Rui Ferreira
      Praceta das Flores 12
      2700-150 Amadora
    `;

    const dados = extrairDadosEtiqueta(textoMock);
    assert.equal(dados.transportadora, "Paack");
    assert.ok(dados.codigo?.includes("PK-9988776655"));
    assert.equal(dados.codigoPostal, "2700-150");
  });

  it("retorna objeto resiliente quando texto for vazio ou ilegível", () => {
    const dadosVazio = extrairDadosEtiqueta("");
    assert.equal(dadosVazio.transportadora, "Outro");
    assert.equal(dadosVazio.codigo, undefined);
  });
});
