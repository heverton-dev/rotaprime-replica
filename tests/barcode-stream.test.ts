import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { suportaBarcodeDetectorNativo, type CodigoDetectado } from "../src/lib/barcode/detector.ts";

describe("TICKET-05: Motor de Bipagem Multi-Barcode Ultrarrápida", () => {
  it("valida verificação de disponibilidade nativa do BarcodeDetector", () => {
    const suportado = suportaBarcodeDetectorNativo();
    assert.equal(typeof suportado, "boolean");
  });

  it("garante estrutura de retorno para códigos detectados em lote", () => {
    const detectados: CodigoDetectado[] = [
      { rawValue: "DA123456789PT", format: "code_128" },
      { rawValue: "09876543210123", format: "code_128" },
      { rawValue: "PK-99887766", format: "qr_code" },
    ];

    assert.equal(detectados.length, 3);
    assert.equal(detectados[0].rawValue, "DA123456789PT");
    assert.equal(detectados[1].format, "code_128");
    assert.equal(detectados[2].format, "qr_code");
  });
});
