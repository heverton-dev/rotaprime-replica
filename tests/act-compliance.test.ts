import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { avaliarJornadaACT, validarPontoNoArmazem, ARMAZEM_PADRAO } from "../src/lib/ponto/geofence.ts";

describe("TICKET-20: Conformidade Laboral ACT e Geofencing de Ponto", () => {
  it("calcula jornada ordinária de 8h sem horas extras", () => {
    const res = avaliarJornadaACT(480); // 8 horas = 480 min
    assert.equal(res.horasNormais, 8);
    assert.equal(res.horasExtras, 0);
    assert.equal(res.conformeSLA, true);
    assert.equal(res.alertaDescanso, false);
  });

  it("calcula horas extras para jornada de 9h30", () => {
    const res = avaliarJornadaACT(570); // 9h30 = 570 min
    assert.equal(res.horasNormais, 8);
    assert.equal(res.horasExtras, 1.5);
    assert.equal(res.conformeSLA, true);
    assert.equal(res.alertaDescanso, false);
  });

  it("dispara alerta de violação ACT para jornada superior a 10h", () => {
    const res = avaliarJornadaACT(660); // 11 horas = 660 min
    assert.equal(res.horasNormais, 8);
    assert.equal(res.horasExtras, 3);
    assert.equal(res.alertaDescanso, true);
    assert.equal(res.conformeSLA, false);
  });

  it("valida ponto dentro e fora do perímetro do armazém", () => {
    // Ponto muito próximo ao armazém de Lisboa (~10m)
    const posDentro = { lat: ARMAZEM_PADRAO.coords.lat + 0.0001, lng: ARMAZEM_PADRAO.coords.lng };
    const resDentro = validarPontoNoArmazem(posDentro);
    assert.equal(resDentro.valido, true);

    // Ponto longe (>5km)
    const posFora = { lat: 38.71, lng: -9.14 };
    const resFora = validarPontoNoArmazem(posFora);
    assert.equal(resFora.valido, false);
    assert.ok(resFora.distanciaM > ARMAZEM_PADRAO.raioMetros);
  });
});
