import test from "node:test";
import assert from "node:assert/strict";
import {
  calcularStatusDocumento,
  avaliarConformidadeEstafeta,
} from "../src/lib/estafetas/validadeDocumentos";

test("TICKET-28: Monitor de Validade Documental de Estafetas", async (t) => {
  const dataHoje = new Date("2026-09-28T00:00:00");

  await t.test("identifica documento válido com folga superior a 30 dias", () => {
    const status = calcularStatusDocumento(
      "carta_conducao",
      "2027-05-15",
      30,
      dataHoje
    );

    assert.equal(status.estado, "valido");
    assert.ok(status.diasRestantes! > 30);
  });

  await t.test("identifica documento a expirar em menos de 30 dias", () => {
    const status = calcularStatusDocumento(
      "seguro_trabalho",
      "2026-10-15",
      30,
      dataHoje
    );

    assert.equal(status.estado, "a_expirar");
    assert.equal(status.diasRestantes, 17);
  });

  await t.test("identifica documento expirado", () => {
    const status = calcularStatusDocumento(
      "carta_conducao",
      "2026-08-20",
      30,
      dataHoje
    );

    assert.equal(status.estado, "expirado");
    assert.ok(status.diasRestantes! < 0);
  });

  await t.test("identifica documento em falta", () => {
    const status = calcularStatusDocumento("registo_criminal", null);
    assert.equal(status.estado, "em_falta");
    assert.equal(status.diasRestantes, null);
  });

  await t.test("avalia conformidade global do estafeta e sinaliza alerta crítico", () => {
    const avaliacao = avaliarConformidadeEstafeta(
      "estafeta-123",
      "Carlos Alberto",
      {
        carta_conducao: "2026-08-01", // Expirada!
        seguro_trabalho: "2027-01-01",
        comprovativo_morada: "2026-12-01",
        registo_criminal: null, // Em falta
      },
      dataHoje
    );

    assert.equal(avaliacao.conforme, false);
    assert.equal(avaliacao.totalExpirados, 1);
    assert.equal(avaliacao.totalEmFalta, 1);
    assert.equal(avaliacao.alertaCritico, true);
  });
});
