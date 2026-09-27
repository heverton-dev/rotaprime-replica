import { useEffect, useState } from "react";

export type Tema = "claro" | "escuro" | "sistema";
const CHAVE = "pr.tema";
const CONSULTA_ESCURO = "(prefers-color-scheme: dark)";

function lerPreferencia(): Tema {
  if (typeof window === "undefined") return "sistema";
  const v = window.localStorage.getItem(CHAVE);
  return v === "claro" || v === "escuro" ? v : "sistema";
}

/** Tema efetivo (resolve "sistema" pela preferência do SO). */
export function temaEfetivo(tema: Tema): "claro" | "escuro" {
  if (tema !== "sistema") return tema;
  if (typeof window === "undefined") return "claro";
  return window.matchMedia(CONSULTA_ESCURO).matches ? "escuro" : "claro";
}

/**
 * Aplica o tema ao documento. A raiz recebe sempre `dark` ou `light` já resolvido,
 * por isso só existe uma definição de modo escuro em `styles.css`.
 */
export function aplicarTema(tema: Tema) {
  if (typeof document === "undefined") return;
  const raiz = document.documentElement;
  const escuro = temaEfetivo(tema) === "escuro";
  raiz.classList.toggle("dark", escuro);
  raiz.classList.toggle("light", !escuro);
  if (tema === "sistema") window.localStorage.removeItem(CHAVE);
  else window.localStorage.setItem(CHAVE, tema);
}

export function useTema() {
  const [tema, setTema] = useState<Tema>("sistema");
  const [, setVersao] = useState(0);

  useEffect(() => {
    const inicial = lerPreferencia();
    setTema(inicial);
    aplicarTema(inicial);
  }, []);

  // Em "sistema", acompanha mudanças da preferência do SO sem recarregar.
  useEffect(() => {
    if (tema !== "sistema") return;
    const mq = window.matchMedia(CONSULTA_ESCURO);
    const aoMudar = () => {
      aplicarTema("sistema");
      setVersao((v) => v + 1);
    };
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, [tema]);

  function definir(t: Tema) {
    setTema(t);
    aplicarTema(t);
  }

  function alternar() {
    definir(temaEfetivo(tema) === "escuro" ? "claro" : "escuro");
  }

  return { tema, efetivo: temaEfetivo(tema), definir, alternar };
}

/** Script inline para aplicar o tema antes da primeira pintura (evita o piscar). */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE}");var e=t==="escuro"||(t!=="claro"&&window.matchMedia("${CONSULTA_ESCURO}").matches);var r=document.documentElement;r.classList.add(e?"dark":"light");}catch(x){}})();`;
