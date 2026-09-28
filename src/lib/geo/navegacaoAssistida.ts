/**
 * Módulo de Navegação Assistida Direta para Motoristas
 * Suporta deep links nativos para Waze, Google Maps e Apple Maps em iOS e Android.
 */

export type AppNavegacao = "waze" | "google" | "google_maps" | "apple" | "nativo";

export interface DestinoNavegacao {
  lat?: number | null;
  lng?: number | null;
  morada?: string | null;
  cliente?: string | null;
}

/** Detecta se o dispositivo do utilizador é iOS (iPhone/iPad/iPod). */
export function isIosDevice(): boolean {
  if (typeof window === "undefined" || !navigator) return false;
  const ua = navigator.userAgent || "";
  const platform = (navigator as any).userAgentData?.platform || navigator.platform || "";
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    /iPad|iPhone|iPod/i.test(platform) ||
    (platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/** Detecta se está a correr num ambiente móvel (iOS ou Android). */
export function isMobileDevice(): boolean {
  if (typeof window === "undefined" || !navigator) return false;
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || isIosDevice();
}

/**
 * Gera o URL ou deep link nativo para a aplicação de navegação escolhida.
 */
export function gerarUrlNavegacao(destino: DestinoNavegacao, app: AppNavegacao = "waze"): string {
  const temCoords = destino.lat != null && destino.lng != null;
  const coordsStr = temCoords ? `${destino.lat},${destino.lng}` : "";
  const moradaEnc = destino.morada ? encodeURIComponent(destino.morada) : "";
  const query = coordsStr || moradaEnc;
  const ios = isIosDevice();
  const mobile = isMobileDevice();

  let targetApp = app;
  if (targetApp === "nativo") {
    targetApp = ios ? "apple" : "google_maps";
  }

  switch (targetApp) {
    case "waze":
      if (mobile) {
        // Deep link nativo do Waze para mobile
        return temCoords
          ? `waze://?ll=${coordsStr}&navigate=yes`
          : `waze://?q=${moradaEnc}&navigate=yes`;
      }
      return temCoords
        ? `https://waze.com/ul?ll=${coordsStr}&navigate=yes`
        : `https://waze.com/ul?q=${moradaEnc}&navigate=yes`;

    case "apple":
      // maps:// abre diretamente a app nativa Mapas no iPhone/iPad/Mac
      return `maps://maps.apple.com/?daddr=${query}&dirflg=d`;

    case "google":
    case "google_maps":
    default:
      if (mobile && !ios && temCoords) {
        // Intent direto no Android para a app Google Maps
        return `google.navigation:q=${coordsStr}&mode=d`;
      }
      return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
  }
}

/**
 * Abre a rota na app nativa de navegação.
 * Em telemóveis, utiliza atribuição de location para acionar o intent nativo do SO sem bloqueador de pop-ups.
 */
export function abrirNavegacao(destino: DestinoNavegacao, app: AppNavegacao = "waze") {
  const url = gerarUrlNavegacao(destino, app);
  const mobile = isMobileDevice();

  if (mobile) {
    window.location.href = url;
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
