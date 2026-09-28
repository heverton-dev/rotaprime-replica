import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizarIban,
  validarIbanPt,
  gerarSepaXml,
  type DestinatarioSepa,
  type ConfiguracaoEmpresaSepa,
} from "../src/lib/banco/sepaXmlGenerator.ts";

describe("TICKET-17: Gerador de Remessa Bancária SEPA XML (ISO 20022)", () => {
  it("normaliza e valida IBANs portugueses corretamente", () => {
    const rawIban = " pt50 0035 0123 4567 8901 2345 6 ";
    const normalizado = normalizarIban(rawIban);
    assert.equal(normalizado, "PT50003501234567890123456");
    assert.equal(validarIbanPt(normalizado), true);

    assert.equal(validarIbanPt("PT50123"), false); // muito curto
    assert.equal(validarIbanPt("ES1234567890123456789012"), true); // internacional valido
  });

  it("gera arquivo SEPA XML pain.001.001.03 em conformidade estrutural", () => {
    const empresa: ConfiguracaoEmpresaSepa = {
      nomeEmpresa: "PRIME ROUTER LOGISTICA LDA",
      nifEmpresa: "512345678",
      ibanOrdenante: "PT50000000000000000000001",
    };

    const destinatarios: DestinatarioSepa[] = [
      {
        id: "pay-1",
        nome: "João Estafeta",
        iban: "PT50003501234567890123456",
        valor: 450.5,
        referencia: "Vencimento Setembro",
      },
      {
        id: "pay-2",
        nome: "Maria Motorista",
        iban: "PT50001809876543210987654",
        valor: 520.0,
      },
    ];

    const resultado = gerarSepaXml(destinatarios, empresa);

    assert.equal(resultado.totalRegistos, 2);
    assert.equal(resultado.valorTotal, 970.5);
    assert.ok(resultado.xml.includes("<MsgId>PRIME-SEPA-"));
    assert.ok(resultado.xml.includes("<InstdAmt Ccy=\"EUR\">450.50</InstdAmt>"));
    assert.ok(resultado.xml.includes("<InstdAmt Ccy=\"EUR\">520.00</InstdAmt>"));
    assert.ok(resultado.xml.includes("<IBAN>PT50003501234567890123456</IBAN>"));
    assert.ok(resultado.xml.includes("<Nm>João Estafeta</Nm>"));
    assert.ok(resultado.xml.includes("<CtrlSum>970.50</CtrlSum>"));
  });
});
