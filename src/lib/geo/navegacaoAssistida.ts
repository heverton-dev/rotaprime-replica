/**
 * Módulo de Navegação Assistida Direta para Motoristas
 * Suporta Waze, Google Maps e Apple Maps com fallback inteligente entre coordenadas GPS e morada textual.
 */

export type AppNavegacao = "waze" | "google" | "google_maps" | "apple";

export interface DestinoNavegacao {
  lat?: number | null;
  lng?: number | null;
  morada?: string | null;
  cliente?: string | null;
}

export function gerarUrlNavegacao(destino: DestinoNavegacao, app: AppNavegacao = "waze"): string {
  const temCoords = destino.lat != null && destino.lng != null;
  const coordsStr = temCoords ? `${destino.lat},${destino.lng}` : "";
  const moradaEnc = destino.morada ? encodeURIComponent(destino.morada) : "";

  switch (app) {
    case "waze":
      if (temCoords) {
        return `https://waze.com/ul?ll=${coordsStr}&navigate=yes`;
      }
      return `https://waze.com/ul?q=${moradaEnc}&navigate=yes`;

    case "google":
    case "google_maps":
      if (temCoords) {
        return `https://www.google.com/maps/dir/?api=1&destination=${coordsStr}`;
      }
      return `https://www.google.com/maps/dir/?api=1&destination=${moradaEnc}`;

    case "apple":
      if (temCoords) {
        return `maps://maps.apple.com/?daddr=${coordsStr}`;
      }
      return `maps://maps.apple.com/?daddr=${moradaEnc}`;
  }
}

export function abrirNavegacao(destino: DestinoNavegacao, app: AppNavegacao = "waze") {
  const url = gerarUrlNavegacao(destino, app);
  window.open(url, "_blank", "noopener,noreferrer");
}
