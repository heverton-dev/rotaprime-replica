import { useState, useCallback } from "react";
import { adapterAtivo } from "@/lib/transportadoras";
import type { DadosEncomenda } from "@/lib/transportadoras";

interface EstadoBusca {
  dados: DadosEncomenda | null;
  carregando: boolean;
  erro: string | null;
}

/**
 * Hook para buscar dados de uma encomenda pelo código de rastreio.
 *
 * Hoje retorna null (adapter nulo ativo).
 * Quando o CttApiAdapter for ativado, este hook passa a devolver dados reais
 * sem qualquer alteração nos componentes que o usam.
 *
 * @example
 * const { buscar, dados, carregando } = useBuscarEncomenda();
 *
 * // Chamado após leitura do código de barras:
 * await buscar("RR123456789PT");
 * if (dados?.destinatario) setCliente(dados.destinatario);
 */
export function useBuscarEncomenda() {
  const [estado, setEstado] = useState<EstadoBusca>({
    dados: null,
    carregando: false,
    erro: null,
  });

  const buscar = useCallback(async (codigo: string) => {
    if (!codigo.trim()) return null;

    setEstado({ dados: null, carregando: true, erro: null });

    try {
      const dados = await adapterAtivo.buscarEncomenda(codigo.trim());
      setEstado({ dados, carregando: false, erro: null });
      return dados;
    } catch {
      setEstado({ dados: null, carregando: false, erro: "Erro ao consultar transportadora." });
      return null;
    }
  }, []);

  const limpar = useCallback(() => {
    setEstado({ dados: null, carregando: false, erro: null });
  }, []);

  return { ...estado, buscar, limpar };
}
