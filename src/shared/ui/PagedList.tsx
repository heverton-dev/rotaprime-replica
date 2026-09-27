import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { usePaginacao, type TamanhoPagina } from "../hooks/usePaginacao";
import { Paginacao } from "./Paginacao";
import { EmptyState } from "./Section";
import { ListSkeleton } from "./Skeletons";

type Props<T> = {
  itens: readonly T[];
  chave: (item: T) => string;
  render: (item: T, indice: number) => ReactNode;
  aCarregar?: boolean | undefined;
  vazio?: { titulo: string; descricao?: string | undefined; acao?: ReactNode } | undefined;
  tamanhoInicial?: TamanhoPagina | undefined;
  semPaginacao?: boolean | undefined;
  className?: string | undefined;
  /** Classe aplicada ao contentor das linhas (por omissão, lista dividida). */
  classeLista?: string | undefined;
};

/** Lista paginada padrão (linhas personalizadas, 10/25/50 por página, vazio e a carregar). */
export function PagedList<T>({
  itens,
  chave,
  render,
  aCarregar,
  vazio,
  tamanhoInicial = 10,
  semPaginacao,
  className,
  classeLista,
}: Props<T>) {
  const estado = usePaginacao(itens, tamanhoInicial);
  const visiveis = semPaginacao ? itens : estado.visiveis;

  if (aCarregar) return <ListSkeleton linhas={4} />;
  if (itens.length === 0)
    return (
      <div className="p-4">
        <EmptyState
          titulo={vazio?.titulo ?? "Sem registos"}
          descricao={vazio?.descricao}
          acao={vazio?.acao}
        />
      </div>
    );

  return (
    <div className={cn("flex flex-col", className)}>
      <div className={cn("divide-y divide-border", classeLista)}>
        {visiveis.map((item, i) => (
          <div key={chave(item)}>{render(item, i)}</div>
        ))}
      </div>
      {semPaginacao ? null : <Paginacao estado={estado} />}
    </div>
  );
}
