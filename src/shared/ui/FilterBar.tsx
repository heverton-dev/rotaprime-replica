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
import { useContextoMovel } from "./contextoMovel";
import { SearchInput } from "./SearchInput";

export type FiltroAtivo = { id: string; label: string; onRemover: () => void };

export type FiltroDeclarativo = {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
};

export type BuscaDeclarativa = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
};

/**
 * Barra de filtros padrão: controlos em linha com distribuição proporcional harmonizada,
 * ações à direita e, por baixo, os filtros ativos como chips removíveis com "Limpar filtros".
 * No telemóvel (`ContextoMovel`) os controlos empilham-se a toda a largura, com 44px
 * de altura, para nada quebrar a linha nem ficar cortado.
 */
export function FilterBar({
  children,
  search,
  filters,
  acoes,
  ativos,
  onLimpar,
  className,
}: {
  children?: ReactNode;
  search?: BuscaDeclarativa;
  filters?: FiltroDeclarativo[];
  acoes?: ReactNode;
  ativos?: FiltroAtivo[];
  onLimpar?: () => void;
  className?: string;
}) {
  const movel = useContextoMovel();
  const temAtivos = Boolean(ativos && ativos.length);
  return (
    <section aria-label="Filtros" className={cn("mb-4 space-y-2 print:hidden", className)}>
      <div
        className={cn(
          "flex gap-2.5",
          movel ? "flex-col items-stretch" : "flex-wrap items-center",
        )}
      >
        <div
          className={cn(
            "flex flex-1 flex-wrap items-center gap-2.5 min-w-0",
            movel && "flex-col items-stretch w-full",
          )}
        >
          {search && (
            <SearchInput
              valor={search.value}
              onChange={search.onChange}
              placeholder={search.placeholder}
            />
          )}
          {filters?.map((f) => (
            <FiltroSelect
              key={f.id}
              rotulo={f.label}
              valor={f.value}
              onChange={f.onChange}
              opcoes={f.options.map((o) => ({ valor: o.value, label: o.label }))}
            />
          ))}
          {children}
        </div>
        {acoes ? (
          <div
            className={cn(
              "flex shrink-0 items-center gap-2",
              movel ? "[&>*]:flex-1 w-full" : "ml-auto flex-wrap",
            )}
          >
            {acoes}
          </div>
        ) : null}
      </div>
      {temAtivos ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {ativos!.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={f.onRemover}
              aria-label={`Remover filtro ${f.label}`}
              className={cn(
                "inline-flex items-center gap-1 rounded-full bg-accent font-medium text-accent-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                movel ? "h-9 px-3 text-sm" : "h-7 px-2.5 text-xs",
              )}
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
              className={cn("px-1.5 text-primary-text", movel ? "h-9" : "h-7")}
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
  rotulo: rotuloProp,
  label: labelProp,
  valor,
  onChange,
  opcoes,
  className,
}: {
  rotulo?: string;
  label?: string;
  valor: string;
  onChange: (v: string) => void;
  opcoes: { valor: string; label: string }[];
  className?: string;
}) {
  const rotulo = rotuloProp ?? labelProp ?? "Filtro";
  const movel = useContextoMovel();
  return (
    <Select value={valor} onValueChange={onChange}>
      <SelectTrigger
        aria-label={rotulo}
        className={cn(
          "h-9 w-auto min-w-[175px] sm:min-w-[185px] max-w-full justify-between gap-2 bg-card text-xs sm:text-sm font-medium",
          movel && "h-11 w-full",
          className,
        )}
      >
        <span className="shrink-0 text-muted-foreground">{rotulo}:</span>
        <span className={cn("truncate font-medium text-foreground", movel && "mr-auto")}>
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
 * No telemóvel (`ContextoMovel`) os atalhos saem, para o calendário ter o ecrã todo.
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
  const movel = useContextoMovel();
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
          className={cn(
            "h-9 min-w-[185px] sm:min-w-[205px] justify-between gap-2 bg-card font-medium text-xs sm:text-sm numeric-data",
            movel && "h-11 w-full",
            className,
          )}
        >
          <CalendarDays className="text-muted-foreground" />
          <span className={cn("truncate", movel && "mr-auto")}>{textoPeriodo(valor)}</span>
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto flex-col p-0 sm:flex-row" align="start">
        {movel ? null : (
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
        )}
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
