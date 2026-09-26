import { useEffect, useState } from "react";

type EventoInstalacao = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let eventoGuardado: EventoInstalacao | null = null;
if (typeof window !== "undefined") {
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

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalada(standalone);
    setDisponivel(!!eventoGuardado);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !("MSStream" in window));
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
    await eventoGuardado.prompt();
    const { outcome } = await eventoGuardado.userChoice;
    if (outcome === "accepted") eventoGuardado = null;
    setDisponivel(!!eventoGuardado);
    return outcome === "accepted" ? "aceite" : "recusada";
  }

  return { disponivel, instalada, ios, instalar };
}
