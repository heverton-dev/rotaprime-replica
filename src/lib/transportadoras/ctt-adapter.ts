/**
 * Adapter CTT Portugal — API Comercial
 *
 * ESTADO: PREPARADO / NÃO ATIVO
 *
 * Para ativar:
 *   1. Assinar contrato com CTT (https://www.ctt.pt/empresas/envios/ferramentas-e-integracao)
 *   2. Receber credenciais (API Key + endpoint de produção)
 *   3. Preencher as variáveis de ambiente abaixo no ficheiro .env
 *   4. Alterar o adapter ativo em `src/lib/transportadoras/index.ts`
 *
 * Variáveis necessárias no .env:
 *   VITE_CTT_API_URL=https://api.ctt.pt/v1          <- fornecido pela CTT
 *   VITE_CTT_API_KEY=SEU_TOKEN_AQUI                 <- fornecido pela CTT
 *
 * Documentação CTT (apenas para parceiros):
 *   https://developer.ctt.pt (acesso após contrato)
 */

import type { DadosEncomenda, ITransportadoraAdapter } from "./tipos";

const CTT_API_URL = import.meta.env.VITE_CTT_API_URL ?? "";
const CTT_API_KEY = import.meta.env.VITE_CTT_API_KEY ?? "";

export class CttApiAdapter implements ITransportadoraAdapter {
  async buscarEncomenda(codigo: string): Promise<DadosEncomenda | null> {
    if (!CTT_API_URL || !CTT_API_KEY) {
      console.warn("[CttApiAdapter] Credenciais CTT não configuradas. Ver src/lib/transportadoras/ctt-adapter.ts");
      return null;
    }

    try {
      const res = await fetch(`${CTT_API_URL}/tracking/${encodeURIComponent(codigo)}`, {
        headers: {
          "Authorization": `Bearer ${CTT_API_KEY}`,
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) return null;

      // TODO: mapear a resposta real da API CTT para DadosEncomenda
      // O schema exacto será fornecido pela CTT após assinatura do contrato.
      // Estrutura esperada (a confirmar com a CTT):
      const raw = await res.json();
      return mapearRespostaCtt(raw, codigo);

    } catch (err) {
      console.error("[CttApiAdapter] Erro ao contactar API CTT:", err);
      return null;
    }
  }
}

/**
 * TODO: Ajustar este mapeamento quando tiver acesso à documentação real da API CTT.
 * Os nomes dos campos são estimativas baseadas em APIs similares europeias.
 */
function mapearRespostaCtt(raw: Record<string, unknown>, codigo: string): DadosEncomenda | null {
  if (!raw) return null;

  return {
    codigo,
    transportadora: "ctt",
    destinatario: (raw["recipientName"] ?? raw["destinatario"] ?? raw["nome"]) as string | undefined,
    morada: (raw["recipientAddress"] ?? raw["morada"]) as string | undefined,
    codigoPostal: (raw["postalCode"] ?? raw["codigoPostal"]) as string | undefined,
    localidade: (raw["city"] ?? raw["localidade"]) as string | undefined,
    estado: mapearEstado((raw["status"] ?? raw["estado"]) as string),
    historico: [],
  };
}

function mapearEstado(s?: string): DadosEncomenda["estado"] {
  if (!s) return "desconhecido";
  const lower = s.toLowerCase();
  if (lower.includes("entregue") || lower.includes("delivered")) return "entregue";
  if (lower.includes("distribui")) return "em_distribuicao";
  if (lower.includes("transito") || lower.includes("transit")) return "em_transito";
  if (lower.includes("tentativa") || lower.includes("failed")) return "tentativa_falhada";
  if (lower.includes("devol") || lower.includes("return")) return "devolvido";
  return "desconhecido";
}
