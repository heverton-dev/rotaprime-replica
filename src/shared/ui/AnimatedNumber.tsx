import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Valor numérico que anima os dígitos quando muda (transitions.dev "number pop-in").
 * Recebe o texto já formatado (ex.: "12/30", "1 234,50 €").
 */
export function AnimatedNumber({ valor, className }: { valor: string; className?: string }) {
  const anterior = useRef(valor);
  const [aAnimar, setAAnimar] = useState(false);

  useEffect(() => {
    if (anterior.current === valor) return;
    anterior.current = valor;
    setAAnimar(true);
    const t = window.setTimeout(() => setAAnimar(false), 700);
    return () => window.clearTimeout(t);
  }, [valor]);

  const partes = valor.split("");
  return (
    <span className={cn("t-digit-group", aAnimar && "is-animating", className)} aria-label={valor}>
      {partes.map((ch, i) => (
        <span
          key={`${i}-${ch}`}
          className="t-digit"
          data-stagger={Math.min(3, Math.floor(i / 2))}
          aria-hidden="true"
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}
