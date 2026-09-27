import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Cabeçalho flutuante padrão das páginas: título, descrição e ações.
 * Fica fixo no topo com fundo translúcido enquanto o conteúdo desliza por baixo.
 */
export function PageHeader({
  titulo,
  descricao,
  acoes,
  antes,
  className,
}: {
  titulo: ReactNode;
  descricao?: ReactNode | undefined;
  acoes?: ReactNode | undefined;
  /** Elemento à esquerda do título (botão de menu, voltar). */
  antes?: ReactNode | undefined;
  className?: string | undefined;
}) {
  return (
    <header
      className={cn("header-floating border-b border-border bg-card print:hidden", className)}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-8 md:py-4">
        <div className="flex min-w-0 items-center gap-2">
          {antes}
          <div className="min-w-0">
            <h1 className="truncate text-lg leading-tight md:text-xl">{titulo}</h1>
            {descricao ? (
              <p className="mt-0.5 truncate text-xs text-muted-foreground md:text-sm">
                {descricao}
              </p>
            ) : null}
          </div>
        </div>
        {acoes ? <div className="flex shrink-0 items-center gap-2">{acoes}</div> : null}
      </div>
    </header>
  );
}
