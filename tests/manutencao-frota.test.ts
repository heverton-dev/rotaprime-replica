import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calcularStatusManutencaoVeiculo } from "../src/lib/frota/manutencaoPreventiva.ts";

describe("TICKET-21: Alerta Preventivo de Revisão e Inspeção Automotiva", () => {
  const dataHoje = new Date("2026-09-28T12:00:00Z");

  it("identifica estado normal quando prazos e km estão distantes", () => {
    const res = calcularStatusManutencaoVeiculo(
      {
        km: 25000,
        inspecao_vencimento: "2027-03-15",
        seguro_vencimento: "2027-04-20",
      },
      dataHoje,
    );
    assert.equal(res.nivelAlerta, "normal");
    assert.equal(res.kmParaRevisao, 15000);
    assert.equal(res.motivosAlerta.length, 0);
  });

  it("dispara atenção para IPO vencendo em 20 dias", () => {
    const res = calcularStatusManutencaoVeiculo(
      {
        km: 10000,
        inspecao_vencimento: "2026-10-18", // 20 dias após 28/09
      },
      dataHoje,
    );
    assert.equal(res.nivelAlerta, "atencao");
    assert.ok(res.motivosAlerta.some((m) => m.includes("IPO")));
  });

  it("dispara alerta crítico para revisão mecânica a menos de 500 km", () => {
    const res = calcularStatusManutencaoVeiculo(
      {
        km: 39800, // faltam 200 km para os 40.000 km
      },
      dataHoje,
    );
    assert.equal(res.nivelAlerta, "critico");
    assert.equal(res.kmParaRevisao, 200);
    assert.ok(res.motivosAlerta.some((m) => m.includes("Revisão iminente")));
  });
});
