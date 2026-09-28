import { useEffect, useState } from "react";

type EventoInstalacao = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let eventoGuardado: EventoInstalacao | null = null;
if (typeof window !== "undefined") {
  // Registra Service Worker para habilitar instalação PWA no Chromium, Edge, Safari e Android
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.debug("[PWA] Service Worker registado:", reg.scope);
        })
        .catch((err) => {
          console.debug("[PWA] Falha ao registar Service Worker:", err);
        });
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    eventoGuardado = e as EventoInstalacao;
    window.dispatchEvent(new Event("pr-pwa-disponivel"));
  });

  window.addEventListener("appinstalled", () => {
    eventoGuardado = null;
    window.dispatchEvent(new Event("pr-pwa-instalada"));
  });
}

/** Estado de instalação da app (PWA) e ação para instalar. */
export function useInstalarPWA() {
  const [disponivel, setDisponivel] = useState(false);
  const [instalada, setInstalada] = useState(false);
  const [ios, setIos] = useState(false);
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalada(standalone);
    setDisponivel(!!eventoGuardado);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window));
    setDesktop(!/android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent));

    const on = () => setDisponivel(!!eventoGuardado);
    const done = () => {
      setInstalada(true);
      setDisponivel(false);
    };
    window.addEventListener("pr-pwa-disponivel", on);
    window.addEventListener("pr-pwa-instalada", done);
    return () => {
      window.removeEventListener("pr-pwa-disponivel", on);
      window.removeEventListener("pr-pwa-instalada", done);
    };
  }, []);

  async function instalar(): Promise<"aceite" | "recusada" | "indisponivel"> {
    if (!eventoGuardado) return "indisponivel";
    try {
      await eventoGuardado.prompt();
      const { outcome } = await eventoGuardado.userChoice;
      if (outcome === "accepted") eventoGuardado = null;
      setDisponivel(!!eventoGuardado);
      return outcome === "accepted" ? "aceite" : "recusada";
    } catch (e) {
      console.error("[PWA] Erro ao disparar prompt de instalação:", e);
      return "indisponivel";
    }
  }

  return { disponivel, instalada, ios, desktop, instalar };
}
