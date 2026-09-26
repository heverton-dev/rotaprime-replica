import { useEffect, useState } from "react";

export type Tema = "claro" | "escuro" | "sistema";
const CHAVE = "pr.tema";

function lerPreferencia(): Tema {
  if (typeof window === "undefined") return "sistema";
  const v = window.localStorage.getItem(CHAVE);
  return v === "claro" || v === "escuro" ? v : "sistema";
}

/** Aplica o tema ao documento: classe `dark`/`light` na raiz. */
export function aplicarTema(tema: Tema) {
  if (typeof document === "undefined") return;
  const raiz = document.documentElement;
  raiz.classList.remove("dark", "light");
  if (tema === "escuro") raiz.classList.add("dark");
  if (tema === "claro") raiz.classList.add("light");
  if (tema === "sistema") window.localStorage.removeItem(CHAVE);
  else window.localStorage.setItem(CHAVE, tema);
}

/** Tema efetivo (resolve "sistema" pela preferência do SO). */
export function temaEfetivo(tema: Tema): "claro" | "escuro" {
  if (tema !== "sistema") return tema;
  if (typeof window === "undefined") return "claro";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

export function useTema() {
  const [tema, setTema] = useState<Tema>("sistema");

  useEffect(() => {
    const inicial = lerPreferencia();
    setTema(inicial);
    aplicarTema(inicial);
  }, []);

  function definir(t: Tema) {
    setTema(t);
    aplicarTema(t);
  }

  function alternar() {
    definir(temaEfetivo(tema) === "escuro" ? "claro" : "escuro");
  }

  return { tema, efetivo: temaEfetivo(tema), definir, alternar };
}

/** Script inline para aplicar o tema guardado antes da primeira pintura (evita o piscar). */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE}");if(t==="escuro")document.documentElement.classList.add("dark");else if(t==="claro")document.documentElement.classList.add("light");}catch(e){}})();`;
