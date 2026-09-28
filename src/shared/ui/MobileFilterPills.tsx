import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MobileFilterPillItem<T extends string = string> {
  valor: T;
  label: string;
  contagem?: number | undefined;
  icone?: ReactNode;
}

interface MobileFilterPillsProps<T extends string = string> {
  itens: readonly MobileFilterPillItem<T>[];
  valorAtivo: T;
  onChange: (valor: T) => void;
  className?: string;
  ariaLabel?: string;
}

/**
 * Pílulas de filtro ergonómicas para ambientes móveis.
 * Deslize horizontal suave, alvos de toque adequados (min 36px) e indicação tátil clara.
 */
export function MobileFilterPills<T extends string = string>({
  itens,
  valorAtivo,
  onChange,
  className,
  ariaLabel = "Filtros rápidos",
}: MobileFilterPillsProps<T>) {
  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      className={cn(
        "flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar select-none touch-pan-x",
        className,
      )}
    >
      {itens.map((item) => {
        const ativo = item.valor === valorAtivo;
        return (
          <button
            key={item.valor}
            type="button"
            role="button"
            aria-pressed={ativo}
            onClick={() => onChange(item.valor)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all shrink-0",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 active:scale-95",
              ativo
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                : "bg-background text-muted-foreground hover:bg-accent/60 hover:text-foreground border border-input/60",
            )}
          >
            {item.icone}
            <span>{item.label}</span>
            {typeof item.contagem === "number" && (
              <span
                className={cn(
                  "ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums",
                  ativo
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.contagem}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
