import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  TAMANHOS_PAGINA,
  type Paginacao as EstadoPaginacao,
  type TamanhoPagina,
} from "../hooks/usePaginacao";

export type PaginacaoProps =
  | { estado: EstadoPaginacao; className?: string }
  | (Partial<EstadoPaginacao> & { estado?: EstadoPaginacao; className?: string });

/** Barra de paginação padrão: intervalo visível, itens por página (10/25/50) e navegação. */
export function Paginacao(props: PaginacaoProps) {
  const estado: EstadoPaginacao | undefined =
    props.estado ||
    (typeof (props as EstadoPaginacao).pagina === "number"
      ? (props as EstadoPaginacao)
      : undefined);

  if (!estado) return null;

  const { pagina, totalPaginas, total, inicio, fim, tamanho } = estado;
  return (
    <div
      className={cn(
        "@container flex flex-nowrap items-center justify-between gap-2 whitespace-nowrap border-t border-border px-4 py-3 text-xs text-muted-foreground",
        props.className,
      )}
    >
      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden @[22rem]:inline">Por página</span>
        <Select
          value={String(tamanho)}
          onValueChange={(v) => estado.definirTamanho(Number(v) as TamanhoPagina)}
        >
          <SelectTrigger className="h-8 w-[72px] text-xs" aria-label="Itens por página">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TAMANHOS_PAGINA.map((t) => (
              <SelectItem key={t} value={String(t)}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p className="numeric-data min-w-0 truncate font-medium" aria-live="polite">
        {total === 0 ? "0 registos" : `${inicio + 1}–${fim} de ${total}`}
      </p>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          onClick={estado.anterior}
          disabled={pagina <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft />
        </Button>
        <span className="numeric-data min-w-[44px] text-center font-medium">
          {pagina} / {totalPaginas}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          onClick={estado.seguinte}
          disabled={pagina >= totalPaginas}
          aria-label="Página seguinte"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
