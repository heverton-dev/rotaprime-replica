import { get, set, del } from "idb-keyval";
import { supabase } from "@/integrations/supabase/client";

export type PendenteKind =
  | "stop"
  | "time"
  | "expense"
  | "alert"
  | "stop-insert"
  | "route"
  | "proof-of-delivery";

export interface ItemPendenteFila {
  id: string;
  kind: PendenteKind;
  targetId?: string;
  payload: Record<string, unknown>;
  timestamp: number;
  tentativas: number;
  fotoBase64?: string;
  assinaturaBase64?: string;
}

const STORAGE_KEY_IDB = "primerouter_offline_queue_v2";

/**
 * Lê todos os itens da fila resiliente no IndexedDB.
 */
export async function obterFilaOffline(): Promise<ItemPendenteFila[]> {
  try {
    const itens = await get<ItemPendenteFila[]>(STORAGE_KEY_IDB);
    return itens || [];
  } catch (err) {
    console.warn("[OfflineQueue] Erro ao ler IndexedDB, fallback para memória:", err);
    return [];
  }
}

/**
 * Salva a lista de itens no IndexedDB e emite evento para a UI.
 */
export async function salvarFilaOffline(fila: ItemPendenteFila[]): Promise<void> {
  try {
    await set(STORAGE_KEY_IDB, fila);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("primerouter:offline-queue-change", { detail: { total: fila.length } }));
    }
  } catch (err) {
    console.error("[OfflineQueue] Falha ao persistir no IndexedDB:", err);
  }
}

/**
 * Adiciona uma mutação à fila local de sincronização.
 */
export async function enfileirarOffline(item: Omit<ItemPendenteFila, "id" | "timestamp" | "tentativas">): Promise<ItemPendenteFila> {
  const fila = await obterFilaOffline();
  const novoItem: ItemPendenteFila = {
    ...item,
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    timestamp: Date.now(),
    tentativas: 0,
  };

  fila.push(novoItem);
  await salvarFilaOffline(fila);
  return novoItem;
}

/**
 * Processa o envio de um item da fila para o Supabase.
 */
export async function processarItemFila(item: ItemPendenteFila): Promise<boolean> {
  try {
    switch (item.kind) {
      case "stop": {
        const { error } = await supabase
          .from("stops")
          .update(item.payload as never)
          .eq("id", item.targetId!);
        if (error) throw error;
        break;
      }
      case "time": {
        const { error } = await supabase.from("time_entries").insert(item.payload as never);
        if (error) throw error;
        break;
      }
      case "expense": {
        const { error } = await supabase.from("expenses").insert(item.payload as never);
        if (error) throw error;
        break;
      }
      case "alert": {
        const { error } = await supabase.from("courier_alerts").insert(item.payload as never);
        if (error) throw error;
        break;
      }
      case "stop-insert": {
        const { error } = await supabase.from("stops").insert(item.payload as never);
        if (error) throw error;
        break;
      }
      case "route": {
        const { error } = await supabase
          .from("delivery_routes")
          .update(item.payload as never)
          .eq("id", item.targetId!);
        if (error) throw error;
        break;
      }
      case "proof-of-delivery": {
        // Atualiza parada com dados de baixa e POD
        const { error } = await supabase
          .from("stops")
          .update(item.payload as never)
          .eq("id", item.targetId!);
        if (error) throw error;
        break;
      }
    }
    return true;
  } catch (err) {
    console.warn(`[OfflineQueue] Falha ao sincronizar item ${item.id} (${item.kind}):`, err);
    return false;
  }
}

/**
 * Drena e sincroniza todos os itens pendentes da fila assim que a rede volta.
 */
export async function drenarFilaOffline(): Promise<{ processados: number; pendentes: number }> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    const filaAtual = await obterFilaOffline();
    return { processados: 0, pendentes: filaAtual.length };
  }

  const fila = await obterFilaOffline();
  if (fila.length === 0) return { processados: 0, pendentes: 0 };

  const restantes: ItemPendenteFila[] = [];
  let processados = 0;

  for (const item of fila) {
    item.tentativas++;
    const sucesso = await processarItemFila(item);
    if (sucesso) {
      processados++;
    } else {
      restantes.push(item);
    }
  }

  await salvarFilaOffline(restantes);
  return { processados, pendentes: restantes.length };
}

// Ouvinte global para disparo automático ao recuperar conexão
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    void drenarFilaOffline();
  });
}
