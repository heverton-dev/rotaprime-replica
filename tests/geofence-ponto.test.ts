import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calcularDistanciaMetros,
  validarPontoNoArmazem,
  avaliarJornadaACT,
  ARMAZEM_PADRAO,
} from "../src/lib/ponto/geofence.ts";

describe("TICKET-08: Geofencing e Conformidade Laboral ACT", () => {
  it("calcula distância geodésica precisa entre duas coordenadas", () => {
    // Mesma coordenada = 0 metros
    const d0 = calcularDistanciaMetros(ARMAZEM_PADRAO.coords, ARMAZEM_PADRAO.coords);
    assert.equal(d0, 0);

    // Coordenada próxima (aprox 100m)
    const d100 = calcularDistanciaMetros(ARMAZEM_PADRAO.coords, {
      lat: ARMAZEM_PADRAO.coords.lat + 0.0008,
      lng: ARMAZEM_PADRAO.coords.lng,
    });
    assert.ok(d100 > 50 && d100 < 150);
  });

  it("valida ponto dentro da cerca do armazém e reprova ponto distante", () => {
    const pontoDentro = validarPontoNoArmazem(ARMAZEM_PADRAO.coords);
    assert.equal(pontoDentro.valido, true);
    assert.equal(pontoDentro.distanciaM, 0);

    // Ponto a 20 km (Sintra / Cascais)
    const pontoDistante = validarPontoNoArmazem({ lat: 38.8000, lng: -9.3800 });
    assert.equal(pontoDistante.valido, false);
    assert.ok(pontoDistante.distanciaM > 5000);
  });

  it("calcula corretamente horas normais e extraordinárias segundo ACT", () => {
    // 8 horas de trabalho (480 minutos)
    const j8 = avaliarJornadaACT(480);
    assert.equal(j8.horasNormais, 8);
    assert.equal(j8.horasExtras, 0);
    assert.equal(j8.conformeSLA, true);

    // 10 horas de trabalho (600 minutos)
    const j10 = avaliarJornadaACT(600);
    assert.equal(j10.horasNormais, 8);
    assert.equal(j10.horasExtras, 2);
    assert.equal(j10.alertaDescanso, false);

    // 12 horas de trabalho (720 minutos) -> excesso legal
    const j12 = avaliarJornadaACT(720);
    assert.equal(j12.horasExtras, 4);
    assert.equal(j12.alertaDescanso, true);
  });
});
