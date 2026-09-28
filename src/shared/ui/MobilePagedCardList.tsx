import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePaginacao, type TamanhoPagina } from "../hooks/usePaginacao";

interface MobilePagedCardListProps<T> {
  titulo: string;
  icone?: ReactNode;
  dica?: string;
  badge?: ReactNode;
  itens: readonly T[];
  chave: (item: T) => string;
  renderItem: (item: T, indice: number) => ReactNode;
  vazioMensagem?: string;
  tamanhoInicial?: TamanhoPagina;
  semPaginacao?: boolean;
  className?: string;
}

/**
 * Cartão de lista móvel padronizado com cabeçalho ergonómico e paginação tátil.
 * Evita quebras de linha em viewports estreitos (ex.: 375px) e permite navegação suave.
 */
export function MobilePagedCardList<T>({
  titulo,
  icone,
  dica = "Toque para ver detalhe",
  badge,
  itens,
  chave,
  renderItem,
  vazioMensagem = "Nenhum registo encontrado.",
  tamanhoInicial = 5,
  semPaginacao = false,
  className,
}: MobilePagedCardListProps<T>) {
  const paginacao = usePaginacao(itens, tamanhoInicial);
  const visiveis = semPaginacao ? itens : paginacao.visiveis;

  return (
    <Card className={cn("overflow-hidden border bg-card shadow-sm", className)}>
      {/* Cabeçalho Ergonómico Mobile */}
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border/50 px-4 py-3 space-y-0">
        <div className="flex min-w-0 items-center gap-2">
          {icone && <div className="shrink-0 text-primary">{icone}</div>}
          <CardTitle className="truncate text-sm font-semibold text-foreground">
            {titulo}
          </CardTitle>
          {badge}
        </div>
        {dica && (
          <span className="shrink-0 text-[11px] font-medium text-muted-foreground select-none">
            {dica}
          </span>
        )}
      </CardHeader>

      {/* Conteúdo da Lista */}
      <CardContent className="divide-y divide-border p-0">
        {itens.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-muted-foreground">{vazioMensagem}</p>
        ) : (
          visiveis.map((item, idx) => (
            <div key={chave(item)}>{renderItem(item, idx)}</div>
          ))
        )}
      </CardContent>

      {/* Paginação Mobile Tátil */}
      {!semPaginacao && itens.length > paginacao.tamanho && (
        <div className="flex items-center justify-between border-t border-border/50 bg-muted/20 px-3.5 py-2 text-xs text-muted-foreground">
          <span className="text-[11px] font-medium tabular-nums">
            {paginacao.inicio + 1}–{paginacao.fim} de {paginacao.total}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 rounded-md"
              onClick={paginacao.anterior}
              disabled={paginacao.pagina <= 1}
              aria-label="Página anterior"
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <span className="min-w-[36px] text-center text-[11px] font-semibold tabular-nums">
              {paginacao.pagina}/{paginacao.totalPaginas}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-7 w-7 rounded-md"
              onClick={paginacao.seguinte}
              disabled={paginacao.pagina >= paginacao.totalPaginas}
              aria-label="Página seguinte"
            >
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
