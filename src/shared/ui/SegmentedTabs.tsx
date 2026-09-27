import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type OpcaoSegmento = {
  valor: string;
  label: ReactNode;
  icone?: ReactNode;
  desativado?: boolean | undefined;
};

/**
 * Separadores em pílula com indicador deslizante (transitions.dev "tabs sliding").
 * Usados para filtros rápidos e alternância de vistas.
 */
export function SegmentedTabs({
  valor,
  opcoes,
  onChange,
  tamanho = "md",
  className,
  ariaLabel,
}: {
  valor: string;
  opcoes: OpcaoSegmento[];
  onChange: (valor: string) => void;
  tamanho?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}) {
  const barra = useRef<HTMLDivElement>(null);
  const [pilula, setPilula] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const raiz = barra.current;
    if (!raiz) return;
    const medir = () => {
      const ativo = raiz.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!ativo) return setPilula(null);
      setPilula({ x: ativo.offsetLeft, w: ativo.offsetWidth });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(raiz);
    return () => ro.disconnect();
  }, [valor, opcoes.length]);

  return (
    <div
      ref={barra}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "t-tabs w-full min-w-0 max-w-full gap-0.5 overflow-x-auto rounded-md bg-muted p-1",
        className,
      )}
    >
      <span
        className="t-tabs-pill rounded-[5px] bg-card shadow-elev-1"
        style={
          pilula
            ? {
                transform: `translateX(${pilula.x}px)`,
                width: pilula.w,
                top: 4,
                height: "calc(100% - 8px)",
              }
            : { opacity: 0 }
        }
        aria-hidden="true"
      />
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            role="tab"
            aria-selected={ativo}
            disabled={o.desativado}
            onClick={() => onChange(o.valor)}
            className={cn(
              "t-tab inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[5px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50",
              tamanho === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-sm",
              ativo ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.icone}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
