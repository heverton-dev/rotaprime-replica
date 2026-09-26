import { useEffect, useMemo, useState } from "react";

export const TAMANHOS_PAGINA = [10, 25, 50] as const;
export type TamanhoPagina = (typeof TAMANHOS_PAGINA)[number];

/**
 * Paginação em memória partilhada por todas as listas da aplicação.
 * Volta à primeira página quando a lista muda de tamanho ou o tamanho da página é alterado.
 */
export function usePaginacao<T>(itens: readonly T[], tamanhoInicial: TamanhoPagina = 10) {
  const [pagina, setPagina] = useState(1);
  const [tamanho, setTamanho] = useState<TamanhoPagina>(tamanhoInicial);

  const total = itens.length;
  const totalPaginas = Math.max(1, Math.ceil(total / tamanho));

  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  const inicio = (Math.min(pagina, totalPaginas) - 1) * tamanho;
  const fim = Math.min(inicio + tamanho, total);
  const visiveis = useMemo(() => itens.slice(inicio, fim), [itens, inicio, fim]);

  return {
    pagina: Math.min(pagina, totalPaginas),
    tamanho,
    total,
    totalPaginas,
    inicio,
    fim,
    visiveis,
    irPara: (p: number) => setPagina(Math.min(Math.max(1, p), totalPaginas)),
    anterior: () => setPagina((p) => Math.max(1, p - 1)),
    seguinte: () => setPagina((p) => Math.min(totalPaginas, p + 1)),
    definirTamanho: (t: TamanhoPagina) => {
      setTamanho(t);
      setPagina(1);
    },
    reiniciar: () => setPagina(1),
  };
}

export type Paginacao = ReturnType<typeof usePaginacao>;
