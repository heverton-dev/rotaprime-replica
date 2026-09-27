import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { pt } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Data local em ISO (aaaa-mm-dd), sem desvio de fuso horário. */
export function isoLocal(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}

/** Converte aaaa-mm-dd numa data local (meia-noite). */
export function dataDeIso(iso: string | undefined | null): Date | undefined {
  if (!iso) return undefined;
  const [a, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!a || !m || !d) return undefined;
  return new Date(a, m - 1, d);
}

const fmtCurta = new Intl.DateTimeFormat("pt-PT", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "27 set. 2026" → "27 set 2026" (sem ponto de abreviatura). */
export function dataCurta(d: Date): string {
  return fmtCurta.format(d).replace(/\./g, "").replace(/ de /g, " ");
}

function limites(min?: string, max?: string) {
  const antes = dataDeIso(min);
  const depois = dataDeIso(max);
  return [...(antes ? [{ before: antes }] : []), ...(depois ? [{ after: depois }] : [])];
}

/**
 * Campo de data próprio (calendário igual em todos os navegadores).
 * Valor em aaaa-mm-dd; string vazia quando não há data.
 */
export function CampoData({
  id,
  valor,
  onChange,
  min,
  max,
  atalhos = true,
  placeholder = "Escolher data",
  desativado,
  className,
  "aria-label": ariaLabel,
}: {
  id?: string;
  valor: string;
  onChange: (valor: string) => void;
  min?: string;
  max?: string;
  /** Mostra Hoje / Ontem no calendário. */
  atalhos?: boolean;
  placeholder?: string;
  desativado?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const selecionada = dataDeIso(valor);
  const hoje = new Date();
  const ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1);
  const permitido = (d: Date) => {
    const iso = isoLocal(d);
    return (!min || iso >= min) && (!max || iso <= max);
  };

  function escolher(d: Date | undefined) {
    if (!d) return;
    onChange(isoLocal(d));
    setAberto(false);
  }

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={desativado}
          aria-label={ariaLabel}
          className={cn(
            "w-full justify-between font-normal numeric-data",
            !selecionada && "text-muted-foreground",
            className,
          )}
        >
          {selecionada ? dataCurta(selecionada) : placeholder}
          <CalendarDays className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={pt}
          weekStartsOn={1}
          selected={selecionada}
          {...(selecionada ? { defaultMonth: selecionada } : {})}
          onSelect={escolher}
          disabled={limites(min, max)}
        />
        {atalhos ? (
          <div className="flex gap-2 border-t border-border p-2">
            {[
              { label: "Hoje", d: hoje },
              { label: "Ontem", d: ontem },
            ].map((a) => (
              <Button
                key={a.label}
                type="button"
                size="sm"
                variant="ghost"
                className="flex-1"
                disabled={!permitido(a.d)}
                onClick={() => escolher(a.d)}
              >
                {a.label}
              </Button>
            ))}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
