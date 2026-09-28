// src/lib/telemetria.ts
// Módulo de cálculo cinemático, detecção de Fake GPS e verificação bitemporal

export type TelemetriaPosicao = {
  lat: number;
  lng: number;
  precisao: number;
  altitude: number | null;
  velocidadeKmh: number | null;
  timestamp: number;
  isMocked: boolean;
  isGodBypass?: boolean;
  anomalias: {
    velocidadeImpossivel: boolean; // > 140 km/h
    precisaoSuspeita: boolean;     // Precisão 0m ou negativa
    saltoEspacial: boolean;        // Salto de alta velocidade / teletransporte
  };
};

/** Raio médio da Terra em metros */
const RAIO_TERRA_METROS = 6371000;

/** Fórmula de Haversine para cálculo de distância entre duas coordenadas em metros */
export function calcularDistanciaHaversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RAIO_TERRA_METROS * c;
}

/** Validação cinemática e estocástica entre duas amostras de GPS consecutivas */
export function analisarCinematica(
  amostraAtual: { lat: number; lng: number; precisao: number; timestamp: number },
  amostraAnterior: { lat: number; lng: number; precisao: number; timestamp: number } | null
): {
  velocidadeKmh: number | null;
  anomalias: {
    velocidadeImpossivel: boolean;
    precisaoSuspeita: boolean;
    saltoEspacial: boolean;
  };
} {
  const precisaoSuspeita = amostraAtual.precisao <= 0;

  if (!amostraAnterior) {
    return {
      velocidadeKmh: null,
      anomalias: {
        velocidadeImpossivel: false,
        precisaoSuspeita,
        saltoEspacial: false,
      },
    };
  }

  const deltaTempoSegundos = Math.max((amostraAtual.timestamp - amostraAnterior.timestamp) / 1000, 0.001);
  const deltaDistanciaMetros = calcularDistanciaHaversine(
    amostraAnterior.lat,
    amostraAnterior.lng,
    amostraAtual.lat,
    amostraAtual.lng
  );

  // v = (m/s) * 3.6 = km/h
  const velocidadeKmh = Math.round(((deltaDistanciaMetros / deltaTempoSegundos) * 3.6) * 10) / 10;

  // Se velocidade > 140 km/h num contexto urbano de entrega
  const velocidadeImpossivel = velocidadeKmh > 140;

  // Salto espacial: Mais de 500 metros em menos de 2 segundos
  const saltoEspacial = deltaDistanciaMetros > 500 && deltaTempoSegundos < 2;

  return {
    velocidadeKmh,
    anomalias: {
      velocidadeImpossivel,
      precisaoSuspeita,
      saltoEspacial,
    },
  };
}

/** Verifica se há coordenadas fixadas pelo Modo Deus via sessionStorage */
export function obterOverrideGodGps(): { lat: number; lng: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("ctt_god_override_gps");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.lat === "number" && typeof parsed?.lng === "number") {
      return { lat: parsed.lat, lng: parsed.lng };
    }
  } catch {
    // ignora erro de parse
  }
  return null;
}
