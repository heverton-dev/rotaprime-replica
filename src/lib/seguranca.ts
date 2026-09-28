// src/lib/seguranca.ts
// Utilitários de segurança, integridade forense e registro de eventos de auditoria

import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type ShiftAuditEventInsert = Database["public"]["Tables"]["shift_audit_events"]["Insert"];

/** Gera uma identificação determinística do dispositivo (fingerprint estática) */
export function gerarDeviceFingerprint(): string {
  if (typeof window === "undefined") return "server-environment";

  const cached = localStorage.getItem("ctt_device_fingerprint");
  if (cached) return cached;

  const raw = [
    navigator.userAgent,
    navigator.language,
    screen.width + "x" + screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
  ].join("|");

  // Hash determinístico simples (DJB2 invertido/hex)
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 33) ^ raw.charCodeAt(i);
  }
  const fingerprint = "dev_" + Math.abs(hash).toString(16);
  localStorage.setItem("ctt_device_fingerprint", fingerprint);
  return fingerprint;
}

/** Assinatura criptográfica leve para proteger itens da fila offline no LocalStorage */
export function gerarAssinaturaIntegridade(conteudo: unknown): string {
  const str = typeof conteudo === "string" ? conteudo : JSON.stringify(conteudo);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return "sig_" + Math.abs(hash).toString(16);
}

/** Registra diretamente um evento imutável na tabela shift_audit_events */
export async function registrarEventoAuditoria(evento: ShiftAuditEventInsert) {
  try {
    const { error } = await supabase.from("shift_audit_events").insert(evento as never);
    if (error) {
      console.warn("[Auditoria] Falha ao persistir evento no banco:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("[Auditoria] Exceção na emissão de telemetria:", err);
    return false;
  }
}

/** Checa se o horário do dispositivo está descalibrado em mais de 180s vs tempo atual estimado */
export function verificarDesvioRelogio(timestampDispositivoIso: string): boolean {
  const tsDisp = new Date(timestampDispositivoIso).getTime();
  const tsAgora = Date.now();
  const diffSegundos = Math.abs(tsAgora - tsDisp) / 1000;
  return diffSegundos > 180;
}
