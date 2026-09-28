import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  gerarSaftXml,
  EMPRESA_DSP_PADRAO,
  type DocumentoFaturacao,
} from "../src/lib/fiscal/saft-generator.ts";

describe("TICKET-10: Módulo Fiscal SAF-T PT e Autofaturação DSP", () => {
  it("gera arquivo XML estruturado de acordo com a especificação SAF-T PT 1.04_01", () => {
    const docsMock: DocumentoFaturacao[] = [
      {
        numeroDocumento: "FT 2026/001",
        dataEmissao: "2026-09-10",
        clienteNif: "500077568",
        clienteNome: "CTT Expresso",
        valorBase: 1000.0,
        taxaIva: 23,
        valorIva: 230.0,
        totalComIva: 1230.0,
        tipoDocumento: "FT",
      },
      {
        numeroDocumento: "AF 2026/001",
        dataEmissao: "2026-09-15",
        clienteNif: "234567890",
        clienteNome: "Estafeta Prestador",
        valorBase: 500.0,
        taxaIva: 0,
        valorIva: 0,
        totalComIva: 500.0,
        tipoDocumento: "AF",
      },
    ];

    const xml = gerarSaftXml({
      empresa: EMPRESA_DSP_PADRAO,
      mesAno: "2026-09",
      documentos: docsMock,
    });

    assert.ok(xml.includes("<AuditFileVersion>1.04_01</AuditFileVersion>"));
    assert.ok(xml.includes(`<CompanyID>${EMPRESA_DSP_PADRAO.nif}</CompanyID>`));
    assert.ok(xml.includes("<InvoiceNo>FT 2026/001</InvoiceNo>"));
    assert.ok(xml.includes("<InvoiceNo>AF 2026/001</InvoiceNo>"));
    assert.ok(xml.includes("<SelfBillingIndicator>1</SelfBillingIndicator>"));
    assert.ok(xml.includes("<TaxExemptionReason>M10 - Isento Artigo 9.º do CIVA</TaxExemptionReason>"));
    assert.ok(xml.includes("<TotalCredit>1730.00</TotalCredit>"));
  });

  it("garante consistência dos dados de identificação da empresa emissora", () => {
    assert.equal(EMPRESA_DSP_PADRAO.pais, "PT");
    assert.equal(EMPRESA_DSP_PADRAO.nif.length, 9);
    assert.ok(EMPRESA_DSP_PADRAO.codigoPostal.includes("-"));
  });
});
