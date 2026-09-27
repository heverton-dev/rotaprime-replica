import { useState, type ReactNode } from "react";
import { CalendarDays, ChevronDown, X } from "lucide-react";
import { pt } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { dataCurta, dataDeIso, isoLocal } from "./CampoData";

export type FiltroAtivo = { id: string; label: string; onRemover: () => void };

/**
 * Barra de filtros padrão: controlos em linha, ações à direita e,
 * por baixo, os filtros ativos como chips removíveis com "Limpar filtros".
 */
export function FilterBar({
  children,
  acoes,
  ativos,
  onLimpar,
  className,
}: {
  children: ReactNode;
  acoes?: ReactNode;
  ativos?: FiltroAtivo[];
  onLimpar?: () => void;
  className?: string;
}) {
  const temAtivos = Boolean(ativos && ativos.length);
  return (
    <section aria-label="Filtros" className={cn("mb-4 space-y-2 print:hidden", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {acoes ? <div className="ml-auto flex flex-wrap items-center gap-2">{acoes}</div> : null}
      </div>
      {temAtivos ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {ativos!.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={f.onRemover}
              aria-label={`Remover filtro ${f.label}`}
              className="inline-flex h-7 items-center gap-1 rounded-full bg-accent px-2.5 text-xs font-medium text-accent-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {f.label}
              <X className="size-3.5 text-muted-foreground" />
            </button>
          ))}
          {onLimpar ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-7 px-1.5 text-primary-text"
              onClick={onLimpar}
            >
              Limpar filtros
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** Seleção de filtro em botão com o rótulo e o valor visíveis ("Estado: Todos"). */
export function FiltroSelect({
  rotulo,
  valor,
  onChange,
  opcoes,
  className,
}: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  opcoes: { valor: string; label: string }[];
  className?: string;
}) {
  return (
    <Select value={valor} onValueChange={onChange}>
      <SelectTrigger
        aria-label={rotulo}
        className={cn("w-auto max-w-full gap-1.5 bg-card", className)}
      >
        <span className="text-muted-foreground">{rotulo}:</span>
        <span className="truncate font-medium">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {opcoes.map((o) => (
          <SelectItem key={o.valor} value={o.valor}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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
  return isoLocal(new Date());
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
  return { inicio: isoLocal(inicio), fim: isoLocal(fim) };
}

/** Texto curto de um período: "21 – 27 set 2026" ou "27 set 2026". */
export function textoPeriodo(p: Periodo): string {
  const a = dataDeIso(p.inicio);
  const b = dataDeIso(p.fim);
  if (!a || !b) return "Escolher período";
  if (p.inicio === p.fim) return dataCurta(a);
  const mesmoAno = a.getFullYear() === b.getFullYear();
  const mesmoMes = mesmoAno && a.getMonth() === b.getMonth();
  if (mesmoMes) return `${a.getDate()} – ${dataCurta(b)}`;
  const inicio = dataCurta(a);
  return `${mesmoAno ? inicio.replace(/ \d{4}$/, "") : inicio} – ${dataCurta(b)}`;
}

/**
 * Botão de período: abre um calendário de intervalo com atalhos
 * (Hoje, 7 dias, 30 dias, Este mês, Mês anterior).
 */
export function PeriodoFiltro({
  valor,
  onChange,
  idPrefixo = "periodo",
  className,
}: {
  valor: Periodo;
  onChange: (p: Periodo) => void;
  idPrefixo?: string;
  className?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [rascunho, setRascunho] = useState<DateRange | undefined>();
  const ativo = PERIODOS_RAPIDOS.find((p) => {
    const c = periodoRapido(p.id);
    return c.inicio === valor.inicio && c.fim === valor.fim;
  })?.id;
  const selecao: DateRange = rascunho ?? {
    from: dataDeIso(valor.inicio),
    to: dataDeIso(valor.fim),
  };

  function abrir(o: boolean) {
    setAberto(o);
    if (!o) setRascunho(undefined);
  }

  function aoSelecionar(_r: DateRange | undefined, dia: Date) {
    // Primeiro clique fixa um extremo; o segundo fecha o intervalo (por qualquer ordem).
    const inicio = rascunho?.from;
    if (!inicio) {
      setRascunho({ from: dia, to: undefined });
      return;
    }
    const [a, b] = inicio <= dia ? [inicio, dia] : [dia, inicio];
    onChange({ inicio: isoLocal(a), fim: isoLocal(b) });
    abrir(false);
  }

  return (
    <Popover open={aberto} onOpenChange={abrir}>
      <PopoverTrigger asChild>
        <Button
          id={`${idPrefixo}-periodo`}
          type="button"
          variant="outline"
          aria-label={`Período: ${textoPeriodo(valor)}`}
          className={cn("justify-between gap-2 bg-card font-medium numeric-data", className)}
        >
          <CalendarDays className="text-muted-foreground" />
          {textoPeriodo(valor)}
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto flex-col p-0 sm:flex-row" align="start">
        <div className="flex gap-1 overflow-x-auto border-b border-border p-2 sm:flex-col sm:border-r sm:border-b-0">
          {PERIODOS_RAPIDOS.map((p) => (
            <Button
              key={p.id}
              type="button"
              size="sm"
              variant="ghost"
              className={cn(
                "justify-start whitespace-nowrap",
                ativo === p.id && "bg-accent font-semibold",
              )}
              onClick={() => {
                onChange(periodoRapido(p.id));
                abrir(false);
              }}
            >
              {p.label}
            </Button>
          ))}
        </div>
        <Calendar
          mode="range"
          locale={pt}
          weekStartsOn={1}
          selected={selecao}
          {...((selecao.to ?? selecao.from) ? { defaultMonth: (selecao.to ?? selecao.from)! } : {})}
          onSelect={aoSelecionar}
          disabled={{ after: new Date() }}
        />
      </PopoverContent>
    </Popover>
  );
}
