import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { detectarConflitosRotas } from "../src/lib/geo/conflitoRotas.ts";

describe("TICKET-18: Geofencing e Detecção de Conflitos de Rotas", () => {
  it("detecta alocação duplicada de veículo no mesmo dia", () => {
    const rotas = [
      { id: "r1", nome: "Rota Norte", data: "2026-09-28", vehicle_id: "car-1" },
      { id: "r2", nome: "Rota Sul", data: "2026-09-28", vehicle_id: "car-1" },
    ];
    const conflitos = detectarConflitosRotas(rotas);
    assert.equal(conflitos.get("r1")?.length, 1);
    assert.equal(conflitos.get("r1")?.[0]?.tipo, "veiculo_duplicado");
    assert.equal(conflitos.get("r2")?.length, 1);
  });

  it("não aponta conflito para veículos em dias distintos", () => {
    const rotas = [
      { id: "r1", nome: "Rota Dia 1", data: "2026-09-28", vehicle_id: "car-1" },
      { id: "r2", nome: "Rota Dia 2", data: "2026-09-29", vehicle_id: "car-1" },
    ];
    const conflitos = detectarConflitosRotas(rotas);
    assert.equal(conflitos.size, 0);
  });

  it("detecta sobreposição geográfica entre rotas com paradas a menos de 350m", () => {
    const rotas = [
      { id: "r1", nome: "Rota Lisboa Centro", data: "2026-09-28" },
      { id: "r2", nome: "Rota Lisboa Baixa", data: "2026-09-28" },
    ];
    const paradas = [
      { id: "p1", route_id: "r1", lat: 38.7115, lng: -9.139 },
      { id: "p2", route_id: "r2", lat: 38.712, lng: -9.1395 }, // ~70m de distância
    ];
    const conflitos = detectarConflitosRotas(rotas, paradas);
    assert.equal(conflitos.get("r1")?.length, 1);
    assert.equal(conflitos.get("r1")?.[0]?.tipo, "sobreposicao_geografica");
  });
});
