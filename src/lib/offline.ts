import { supabase } from "@/integrations/supabase/client";

/**
 * Fila local de sincronização: quando o estafeta está sem rede, as atualizações
 * de paradas e registos de ponto ficam guardadas no dispositivo e são enviadas
 * sequencialmente assim que a ligação regressa.
 */
type Pendente =
  | { kind: "stop"; id: string; campos: Record<string, unknown>; signature?: string }
  | { kind: "time"; payload: Record<string, unknown>; signature?: string }
  | { kind: "shift-audit"; payload: Record<string, unknown>; signature?: string }
  | { kind: "expense"; payload: Record<string, unknown>; signature?: string }
  | { kind: "alert"; payload: Record<string, unknown>; signature?: string }
  | { kind: "stop-insert"; payload: Record<string, unknown>; signature?: string }
  | { kind: "route"; id: string; campos: Record<string, unknown>; signature?: string };

import { gerarAssinaturaIntegridade } from "@/lib/seguranca";

const CHAVE = "ctt.fila-sincronizacao";

function ler(): Pendente[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(CHAVE) ?? "[]") as Pendente[];
  } catch {
    return [];
  }
}

function escrever(fila: Pendente[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CHAVE, JSON.stringify(fila));
  window.dispatchEvent(new Event("ctt-fila"));
}

export function tamanhoFila() {
  return ler().length;
}

function enfileirar(item: Pendente) {
  const itemAssinado = {
    ...item,
    signature: gerarAssinaturaIntegridade(item),
  };
  escrever([...ler(), itemAssinado]);
}

async function enviar(item: Pendente) {
  switch (item.kind) {
    case "stop": {
      const { error } = await supabase
        .from("stops")
        .update(item.campos as never)
        .eq("id", item.id);
      if (error) throw error;
      return;
    }
    case "time": {
      const { error } = await supabase.from("time_entries").insert(item.payload as never);
      if (error) throw error;
      return;
    }
    case "shift-audit": {
      const { error } = await supabase.from("shift_audit_events").insert(item.payload as never);
      if (error) {
        console.warn("shift_audit_events não gravado:", error.message);
      }
      return;
    }
    case "expense": {
      const { error } = await supabase.from("expenses").insert(item.payload as never);
      if (error) throw error;
      return;
    }
    case "alert": {
      const { error } = await supabase.from("courier_alerts").insert(item.payload as never);
      if (error) throw error;
      return;
    }
    case "stop-insert": {
      const { error } = await supabase.from("stops").insert(item.payload as never);
      if (error) throw error;
      return;
    }
    case "route": {
      const { error } = await supabase
        .from("delivery_routes")
        .update(item.campos as never)
        .eq("id", item.id);
      if (error) throw error;
      return;
    }
  }
}

/** Tenta enviar já; sem rede ou em falha, guarda na fila local. */
async function tentar(item: Pendente): Promise<{ sincronizado: boolean }> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    enfileirar(item);
    return { sincronizado: false };
  }
  try {
    await enviar(item);
    return { sincronizado: true };
  } catch {
    enfileirar(item);
    return { sincronizado: false };
  }
}

/** Custo em rota (combustível, portagem…) com comprovativo opcional. */
export function guardarCusto(payload: Record<string, unknown>) {
  return tentar({ kind: "expense", payload });
}

/** Alerta de emergência com motivo e nota; sem rede fica em fila. */
export function enviarAlerta(payload: Record<string, unknown>) {
  return tentar({ kind: "alert", payload });
}

/** Nova parada acrescentada pelo estafeta (carga do dia). */
export function inserirParada(payload: Record<string, unknown>) {
  return tentar({ kind: "stop-insert", payload });
}

/** Alteração da rota do estafeta (iniciar/concluir). */
export function guardarRota(id: string, campos: Record<string, unknown>) {
  return tentar({ kind: "route", id, campos });
}

/** Tenta enviar já; em falha ou sem rede, guarda para sincronizar mais tarde. */
export async function guardarParada(id: string, campos: Record<string, unknown>) {
  const item: Pendente = { kind: "stop", id, campos };
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    enfileirar(item);
    return { sincronizado: false };
  }
  try {
    await enviar(item);
    return { sincronizado: true };
  } catch {
    enfileirar(item);
    return { sincronizado: false };
  }
}

export async function guardarEventoAuditoria(payload: Record<string, unknown>) {
  return tentar({ kind: "shift-audit", payload });
}

export async function guardarPonto(
  payload: Record<string, unknown>,
  payloadAuditoria?: Record<string, unknown>
) {
  const item: Pendente = { kind: "time", payload };
  const resPonto = await tentar(item);

  if (payloadAuditoria) {
    const itemAudit: Pendente = { kind: "shift-audit", payload: payloadAuditoria };
    await tentar(itemAudit);
  }

  return resPonto;
}

/** Envia a fila por ordem de entrada. Devolve quantos itens foram enviados. */
export async function sincronizarFila() {
  const fila = ler();
  let enviados = 0;
  for (const item of fila) {
    try {
      await enviar(item);
      enviados++;
    } catch {
      break;
    }
  }
  if (enviados) escrever(fila.slice(enviados));
  return enviados;
}

/** Telemetria de posição do estafeta: envio direto; sem rede, descarta (a próxima leitura substitui). */
export async function enviarPosicao(lat: number, lng: number, precisao: number | null) {
  if (typeof navigator !== "undefined" && !navigator.onLine) return false;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return false;
  const { error } = await supabase.from("courier_locations").upsert({
    user_id: data.user.id,
    lat,
    lng,
    precisao,
    updated_at: new Date().toISOString(),
  });
  return !error;
}
