/**
 * Módulo de validação de geofencing e conformidade com a legislação laboral de Portugal (ACT).
 */

export interface Coordenadas {
  lat: number;
  lng: number;
}

export interface CercaArmazem {
  nome: string;
  coords: Coordenadas;
  raioMetros: number;
}

/** Coordenadas padrão da base / armazém logístico de Lisboa (Cabo Ruivo / Prior Velho) */
export const ARMAZEM_PADRAO: CercaArmazem = {
  nome: "Centro Operacional Principal (Lisboa)",
  coords: { lat: 38.7672, lng: -9.1125 },
  raioMetros: 350, // 350 metros de tolerância de geofence
};

/**
 * Fórmula de Haversine para cálculo da distância geodésica em metros.
 */
export function calcularDistanciaMetros(p1: Coordenadas, p2: Coordenadas): number {
  const R = 6371e3; // Raio da Terra em metros
  const rad = (graus: number) => (graus * Math.PI) / 180;

  const dLat = rad(p2.lat - p1.lat);
  const dLng = rad(p2.lng - p1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(p1.lat)) * Math.cos(rad(p2.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Valida se a marcação de ponto do colaborador ocorreu dentro do perímetro delimitado do armazém.
 */
export function validarPontoNoArmazem(
  posicao: Coordenadas,
  armazem: CercaArmazem = ARMAZEM_PADRAO
): { valido: boolean; distanciaM: number; mensagem: string } {
  const distancia = calcularDistanciaMetros(posicao, armazem.coords);
  const dentro = distancia <= armazem.raioMetros;

  return {
    valido: dentro,
    distanciaM: distancia,
    mensagem: dentro
      ? `Ponto validado dentro do perímetro (${distancia}m da base).`
      : `Ponto fora da cerca operacional: colaborador a ${distancia}m da base (limite: ${armazem.raioMetros}m).`,
  };
}

/**
 * Calcula conformidade da jornada diária com o Código do Trabalho (Artigo 214º ACT).
 */
export function avaliarJornadaACT(minutosTrabalhados: number): {
  horasNormais: number;
  horasExtras: number;
  conformeSLA: boolean;
  alertaDescanso: boolean;
} {
  const horas = minutosTrabalhados / 60;
  const horasNormais = Math.min(horas, 8);
  const horasExtras = Math.max(0, horas - 8);
  const alertaDescanso = horas > 10; // Excesso de limite diário máximo legal

  return {
    horasNormais: Number(horasNormais.toFixed(2)),
    horasExtras: Number(horasExtras.toFixed(2)),
    conformeSLA: !alertaDescanso,
    alertaDescanso,
  };
}
