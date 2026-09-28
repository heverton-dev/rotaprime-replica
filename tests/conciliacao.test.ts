import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseFaturaCTT } from "../src/lib/financeiro/parsers/ctt.ts";
import { parseFaturaDPD } from "../src/lib/financeiro/parsers/dpd.ts";
import { parseFaturaPaack } from "../src/lib/financeiro/parsers/paack.ts";
import {
  executarConciliacaoReversa,
  type PacoteBipadoSistema,
} from "../src/lib/financeiro/conciliador.ts";

describe("TICKET-06: Motor de Conciliação Reversa de Faturas (CTT, DPD, Paack)", () => {
  it("faz o parsing de fatura CTT identificando pacotes pagos e penalidades", () => {
    const csvCTT = `
      Objeto;Data;Valor;Penalidade
      DA112233445PT;2026-09-27;1.85;0.00
      DA998877665PT;2026-09-27;1.85;5.00;Atraso SLA
    `;

    const itens = parseFaturaCTT(csvCTT);
    assert.equal(itens.length, 2);
    assert.equal(itens[0].codigo, "DA112233445PT");
    assert.equal(itens[0].valorPago, 1.85);
    assert.equal(itens[1].penalidade, 5.0);
    assert.equal(itens[1].statusFatura, "penalizado");
  });

  it("confronta pacotes bipados com a fatura e detecta glosas / pacotes não pagos", () => {
    const faturaItens = [
      {
        codigo: "DA112233445PT",
        data: "2026-09-27",
        valorPago: 2.0,
        penalidade: 0,
        statusFatura: "pago" as const,
      },
    ];

    const pacotesSistema: PacoteBipadoSistema[] = [
      {
        codigo: "DA112233445PT",
        valorEsperado: 2.0,
        estado: "concluida",
        data: "2026-09-27",
      },
      {
        codigo: "DA999999999PT", // Não veio na fatura da contratante!
        valorEsperado: 2.5,
        estado: "concluida",
        data: "2026-09-27",
      },
    ];

    const resultado = executarConciliacaoReversa(faturaItens, pacotesSistema);

    assert.equal(resultado.totalPacotesSistema, 2);
    assert.equal(resultado.pacotesEmConformidade, 1);
    assert.equal(resultado.prejuizoDetectado, 2.5); // 2.50€ de perda detectada

    const naoFaturado = resultado.divergencias.find((d) => d.tipo === "nao_faturado");
    assert.ok(naoFaturado);
    assert.equal(naoFaturado?.codigo, "DA999999999PT");
    assert.equal(naoFaturado?.diferenca, 2.5);
  });
});
