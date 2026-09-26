import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { SegmentedTabs } from "./SegmentedTabs";

/** Contentor de filtros padrão: grelha de campos à esquerda e ações à direita. */
export function FilterBar({
  children,
  acoes,
  rodape,
  className,
}: {
  children: ReactNode;
  acoes?: ReactNode;
  rodape?: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label="Filtros"
      className={cn("mb-4 rounded-lg border border-border bg-card p-4 print:hidden", className)}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
        {acoes ? <div className="flex shrink-0 flex-wrap items-end gap-2">{acoes}</div> : null}
      </div>
      {rodape ? <div className="mt-3 flex flex-wrap items-center gap-2">{rodape}</div> : null}
    </section>
  );
}

export type Periodo = { inicio: string; fim: string };

export const PERIODOS_RAPIDOS = [
  { id: "hoje", label: "Hoje" },
  { id: "7dias", label: "7 dias" },
  { id: "30dias", label: "30 dias" },
  { id: "mes", label: "Este mês" },
  { id: "mes_anterior", label: "Mês anterior" },
] as const;

export function hojeISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Calcula um período a partir de um atalho. */
export function periodoRapido(id: string): Periodo {
  const fim = new Date();
  const inicio = new Date();
  if (id === "7dias") inicio.setDate(fim.getDate() - 6);
  if (id === "30dias") inicio.setDate(fim.getDate() - 29);
  if (id === "mes") inicio.setDate(1);
  if (id === "mes_anterior") {
    inicio.setMonth(inicio.getMonth() - 1, 1);
    fim.setDate(0);
  }
  return { inicio: inicio.toISOString().slice(0, 10), fim: fim.toISOString().slice(0, 10) };
}

/** Par de datas com atalhos (hoje, 7 dias, 30 dias, este mês, mês anterior). */
export function PeriodoFiltro({
  valor,
  onChange,
  idPrefixo = "periodo",
}: {
  valor: Periodo;
  onChange: (p: Periodo) => void;
  idPrefixo?: string;
}) {
  const ativo = PERIODOS_RAPIDOS.find((p) => {
    const c = periodoRapido(p.id);
    return c.inicio === valor.inicio && c.fim === valor.fim;
  })?.id;
  return (
    <>
      <div className="min-w-0 space-y-1.5">
        <Label htmlFor={`${idPrefixo}-inicio`}>Data inicial</Label>
        <Input
          id={`${idPrefixo}-inicio`}
          type="date"
          value={valor.inicio}
          max={valor.fim}
          onChange={(e) => onChange({ ...valor, inicio: e.target.value })}
        />
      </div>
      <div className="min-w-0 space-y-1.5">
        <Label htmlFor={`${idPrefixo}-fim`}>Data final</Label>
        <Input
          id={`${idPrefixo}-fim`}
          type="date"
          value={valor.fim}
          min={valor.inicio}
          onChange={(e) => onChange({ ...valor, fim: e.target.value })}
        />
      </div>
      <div className="min-w-0 space-y-1.5 sm:col-span-2">
        <Label>Atalhos</Label>
        <SegmentedTabs
          valor={ativo ?? ""}
          opcoes={PERIODOS_RAPIDOS.map((p) => ({ valor: p.id, label: p.label }))}
          onChange={(id) => onChange(periodoRapido(id))}
          tamanho="sm"
        />
      </div>
    </>
  );
}
