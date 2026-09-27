import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { toneText, type Tone } from "../tones";

/** Par etiqueta/valor empilhado (fichas de detalhe). */
export function DataField({
  label,
  valor,
  className,
}: {
  label: string;
  valor: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="truncate font-medium">{valor}</p>
    </div>
  );
}

/** Linha etiqueta/valor alinhada (resumos financeiros e operacionais). */
export function DataRow({ label, valor, tone }: { label: string; valor: string; tone?: Tone }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("numeric-data", tone && toneText[tone])}>{valor}</span>
    </div>
  );
}
