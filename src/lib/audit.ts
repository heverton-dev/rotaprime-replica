import { supabase } from "@/integrations/supabase/client";

export type AuditAcao = "INSERT" | "UPDATE" | "DELETE";

export interface AuditLogPayload {
  tabela: string;
  registro_id: string;
  acao: AuditAcao;
  dados_anteriores?: Record<string, unknown> | null;
  dados_novos?: Record<string, unknown> | null;
  realizado_por?: string | null;
}

/**
 * Registra um evento de auditoria no Supabase.
 * Nunca interrompe ou derruba a operação do usuário caso falhe,
 * garantindo rastreabilidade sem travar a interface.
 */
export async function registrarAuditoria(payload: AuditLogPayload): Promise<boolean> {
  try {
    let userId = payload.realizado_por;
    if (!userId) {
      const { data: authData } = await supabase.auth.getUser();
      userId = authData?.user?.id ?? null;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from("audit_logs") as any).insert({
      tabela: payload.tabela,
      registro_id: payload.registro_id,
      acao: payload.acao,
      dados_anteriores: payload.dados_anteriores ?? null,
      dados_novos: payload.dados_novos ?? null,
      realizado_por: userId,
    });

    if (error) {
      console.warn("[Auditoria] Falha ao persistir audit_log:", error.message);
      return false;
    }

    return true;
  } catch (err) {
    console.error("[Auditoria] Erro inesperado ao registrar auditoria:", err);
    return false;
  }
}
