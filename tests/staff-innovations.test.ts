import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { gerarUrlNavegacao } from "../src/lib/geo/navegacaoAssistida.ts";
import { calcularSha256, aplicarCarimboCriptografico } from "../src/lib/imagem/carimboCripto.ts";

describe("TICKETS-10 & 11: Inovações do Cockpit Staff", () => {
  it("gera URLs canônicas de navegação assistida para Waze e Google Maps", () => {
    const destinoCoords = {
      lat: 38.7223,
      lng: -9.1393,
      morada: "Av. da Liberdade, Lisboa",
    };

    const urlWaze = gerarUrlNavegacao(destinoCoords, "waze");
    assert.match(urlWaze, /waze\.com\/ul\?ll=38\.7223,-9\.1393/);

    const urlMaps = gerarUrlNavegacao(destinoCoords, "google_maps");
    assert.match(urlMaps, /google\.com\/maps\/dir\/\?api=1&destination=38\.7223,-9\.1393/);

    const destinoTexto = {
      morada: "Rua Garrett 24, Lisboa",
    };
    const urlTextoWaze = gerarUrlNavegacao(destinoTexto, "waze");
    assert.match(urlTextoWaze, /q=Rua%20Garrett%2024%2C%20Lisboa/);
  });

  it("calcula hash SHA-256 de string de telemetria", async () => {
    const texto = "PRIME_ROUTER_AUDIT_STRING_TEST_2026";
    const hash = await calcularSha256(texto);
    assert.equal(typeof hash, "string");
    assert.equal(hash.length, 64);
  });

  it("aplica carimbo criptográfico com fallback seguro para ambiente de teste", async () => {
    const fakeDataUrl = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
    const res = await aplicarCarimboCriptografico(fakeDataUrl, {
      lat: 38.72,
      lng: -9.14,
      precisaoM: 5,
      autorId: "user-test-123",
      paradaId: "stop-abc-789",
    });

    assert.equal(typeof res.sha256, "string");
    assert.equal(res.sha256.length, 64);
    assert.ok(res.dataUrl);
    assert.ok(res.carimbadoEm);
  });
});
