import { describe, expect, it } from "vitest";
import { GEOFENCE_RAIO_M, distanciaM, minutosEntre } from "@/lib/domain";

describe("distanciaM (Haversine)", () => {
  it("é zero para o mesmo ponto", () => {
    expect(distanciaM({ lat: 38.7223, lng: -9.1393 }, { lat: 38.7223, lng: -9.1393 })).toBe(0);
  });

  it("Lisboa → Porto fica perto de 274 km", () => {
    const d = distanciaM({ lat: 38.7223, lng: -9.1393 }, { lat: 41.1579, lng: -8.6291 });
    expect(d).toBeGreaterThan(270_000);
    expect(d).toBeLessThan(280_000);
  });

  it("~100 m de latitude cai dentro da geofence", () => {
    const d = distanciaM({ lat: 38.7223, lng: -9.1393 }, { lat: 38.7232, lng: -9.1393 });
    expect(d).toBeLessThan(GEOFENCE_RAIO_M);
  });
});

describe("minutosEntre", () => {
  it("devolve null sem início", () => {
    expect(minutosEntre(null, "2026-01-01T10:00:00Z")).toBeNull();
  });

  it("conta minutos inteiros", () => {
    expect(minutosEntre("2026-01-01T10:00:00Z", "2026-01-01T10:12:00Z")).toBe(12);
  });

  it("nunca fica negativo", () => {
    expect(minutosEntre("2026-01-01T10:12:00Z", "2026-01-01T10:00:00Z")).toBe(0);
  });
});
