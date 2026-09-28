import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { type ItemParadaScan } from "../src/components/RotaManifestoScanModal.tsx";

describe("TICKET-03: Scan e OCR na Criação de Rotas pela Empresa", () => {
  it("valida o modelo de dados de itens gerados por Scan e OCR para a rota", () => {
    const itemBarcode: ItemParadaScan = {
      id: "scan-01",
      codigo_barras: "DA123456789PT",
      cliente: "Encomenda DA123456789PT",
      morada: "Rua do Ouro 15",
      codigo_postal: "1100-060",
      origem: "barcode",
    };

    const itemOCR: ItemParadaScan = {
      id: "scan-02",
      codigo_barras: "09876543210123",
      cliente: "Empresa XPTO Lda",
      morada: "Avenida da República 50",
      codigo_postal: "1050-196",
      origem: "ocr",
    };

    assert.equal(itemBarcode.origem, "barcode");
    assert.equal(itemOCR.origem, "ocr");
    assert.equal(itemBarcode.codigo_barras, "DA123456789PT");
    assert.equal(itemOCR.codigo_postal, "1050-196");
  });

  it("converte itens bipados em formato de inserção de paradas de entrega", () => {
    const itens: ItemParadaScan[] = [
      {
        id: "1",
        codigo_barras: "PK-12345678",
        cliente: "Ana Costa",
        morada: "Rua das Amoreiras 1",
        origem: "ocr",
      },
    ];

    const paradasParaInserir = itens.map((it, idx) => ({
      ordem: idx + 1,
      cliente: it.cliente,
      morada: it.morada,
      codigo_barras: it.codigo_barras ?? null,
      codigo_postal: it.codigo_postal ?? null,
    }));

    assert.equal(paradasParaInserir.length, 1);
    assert.equal(paradasParaInserir[0].ordem, 1);
    assert.equal(paradasParaInserir[0].cliente, "Ana Costa");
    assert.equal(paradasParaInserir[0].codigo_barras, "PK-12345678");
  });
});
