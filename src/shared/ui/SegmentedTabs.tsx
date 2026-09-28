import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useContextoMovel } from "./contextoMovel";

export type OpcaoSegmento = {
  valor: string;
  label: ReactNode;
  icone?: ReactNode;
  desativado?: boolean | undefined;
  /** Número de itens da opção; 0 aparece esbatido mas a opção continua selecionável. */
  contagem?: number | undefined;
};

/**
 * Separadores em pílula com indicador deslizante (transitions.dev "tabs sliding").
 * Usados para filtros rápidos e alternância de vistas.
 * `preencher`: divide a largura em partes iguais (sem scroll horizontal) e mostra a
 * contagem por baixo do rótulo, com alvo de toque de 44px. É o padrão dentro do
 * `MobileShell` (ver `ContextoMovel`); passe `preencher={false}` para o desligar.
 */
export function SegmentedTabs({
  valor,
  opcoes,
  onChange,
  tamanho = "md",
  className,
  ariaLabel,
  preencher: preencherProp,
}: {
  valor: string;
  opcoes: OpcaoSegmento[];
  onChange: (valor: string) => void;
  tamanho?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
  preencher?: boolean;
}) {
  const movel = useContextoMovel();
  const preencher = preencherProp ?? movel;
  const barra = useRef<HTMLDivElement>(null);
  const [pilula, setPilula] = useState<{ x: number; y: number; w: number; h: number } | null>(
    null,
  );

  useLayoutEffect(() => {
    const raiz = barra.current;
    if (!raiz) return;
    const medir = () => {
      const ativo = raiz.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!ativo) return setPilula(null);
      setPilula({
        x: ativo.offsetLeft,
        y: ativo.offsetTop,
        w: ativo.offsetWidth,
        h: ativo.offsetHeight,
      });
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(raiz);
    return () => ro.disconnect();
  }, [valor, opcoes.length, preencher]);

  return (
    <div
      ref={barra}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "t-tabs w-full min-w-0 max-w-full gap-0.5 rounded-md bg-muted p-1",
        preencher ? "overflow-hidden" : "overflow-x-auto",
        className,
      )}
    >
      <span
        className="t-tabs-pill rounded-[5px] bg-card shadow-elev-1"
        style={
          pilula
            ? {
                transform: `translate(${pilula.x}px, ${pilula.y}px)`,
                width: pilula.w,
                top: 0,
                height: pilula.h,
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
              "t-tab inline-flex items-center justify-center rounded-[5px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50",
              preencher
                ? "h-11 min-w-0 flex-1 basis-0 flex-col gap-0 px-1 text-[13px] leading-tight"
                : cn("shrink-0 gap-1.5", tamanho === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-sm"),
              ativo ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span className={cn("inline-flex items-center gap-1.5", preencher && "max-w-full truncate")}>
              {o.icone}
              {o.label}
            </span>
            {o.contagem != null ? (
              <span
                className={cn(
                  "tabular-nums",
                  preencher ? "text-[11px] font-medium" : "text-xs font-medium",
                  o.contagem === 0 && "opacity-50",
                )}
              >
                {o.contagem}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
