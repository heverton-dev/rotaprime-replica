import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validarConteudoSaftXml, validarNifPt } from "../src/lib/fiscal/validadorSaftXsd.ts";

describe("TICKET-26: Pré-Validador de Esquema XSD no Módulo SAF-T", () => {
  it("valida NIFs portugueses com algoritmo de módulo 11", () => {
    assert.equal(validarNifPt("500123459"), false); // dígito errado
    assert.equal(validarNifPt("500000001"), false); // dígito de controlo errado
    assert.equal(validarNifPt("123"), false);
  });

  it("aprova SAF-T com cabeçalho canónico 1.04_01 e moeda EUR", () => {
    const xmlValido = `<?xml version="1.0" encoding="Windows-1252"?>
      <AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:PT_1.04_01">
        <Header>
          <AuditFileVersion>1.04_01</AuditFileVersion>
          <CompanyID>500123456</CompanyID>
          <TaxAccountingBasis>F</TaxAccountingBasis>
          <CurrencyCode>EUR</CurrencyCode>
        </Header>
        <MasterFiles></MasterFiles>
      </AuditFile>`;

    const res = validarConteudoSaftXml(xmlValido);
    assert.equal(res.valido, true);
    assert.equal(res.totalErros, 0);
  });

  it("rejeita XML com versão incorreta ou moeda diferente de EUR", () => {
    const xmlInvalido = `
      <AuditFile>
        <Header>
          <AuditFileVersion>2.00</AuditFileVersion>
          <CompanyID>500123456</CompanyID>
          <TaxAccountingBasis>F</TaxAccountingBasis>
          <CurrencyCode>USD</CurrencyCode>
        </Header>
      </AuditFile>`;

    const res = validarConteudoSaftXml(xmlInvalido);
    assert.equal(res.valido, false);
    assert.ok(res.erros.some((e) => e.campo === "AuditFileVersion"));
    assert.ok(res.erros.some((e) => e.campo === "CurrencyCode"));
  });
});
