import { SupabaseClient } from "@supabase/supabase-js";

export interface RotaAtivaEstafeta {
  id: string;
  nome: string;
  data: string;
  estado: string;
  valor_por_parada: number | null;
  isDemoFallback?: boolean;
}

/**
 * Procura a rota do dia para o estafeta atual.
 * Se o estafeta não tiver rota própria atribuída para hoje,
 * busca automaticamente a rota demonstrativa ativa ([DEMO])
 * permitindo testes imediatos por qualquer utilizador (GOD, gestores ou prospects).
 */
export async function buscarRotaDoDiaComFallback(
  supabase: SupabaseClient,
  userId: string | undefined,
): Promise<RotaAtivaEstafeta | null> {
  const hoje = new Date().toISOString().slice(0, 10);

  // 1. Tentar encontrar rota atribuída diretamente ao utilizador
  if (userId) {
    const { data: rotaUsuario, error: erroUsuario } = await supabase
      .from("delivery_routes")
      .select("id, nome, data, estado, valor_por_parada")
      .eq("estafeta_id", userId)
      .eq("data", hoje)
      .neq("estado", "cancelada")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!erroUsuario && rotaUsuario) {
      return {
        ...rotaUsuario,
        isDemoFallback: false,
      };
    }
  }

  // 2. Fallback: procurar rota demonstrativa do dia ([DEMO])
  const { data: rotasDemo, error: erroDemo } = await supabase
    .from("delivery_routes")
    .select("id, nome, data, estado, valor_por_parada")
    .like("nome", "[DEMO]%")
    .eq("data", hoje)
    .neq("estado", "cancelada")
    .order("created_at", { ascending: false })
    .limit(1);

  if (!erroDemo && rotasDemo && rotasDemo.length > 0) {
    return {
      ...rotasDemo[0],
      isDemoFallback: true,
    };
  }

  // 3. Fallback secundário: se não houver rota [DEMO] de hoje, buscar qualquer rota [DEMO] recente
  const { data: qualquerDemo, error: erroQualquer } = await supabase
    .from("delivery_routes")
    .select("id, nome, data, estado, valor_por_parada")
    .like("nome", "[DEMO]%")
    .neq("estado", "cancelada")
    .order("data", { ascending: false })
    .limit(1);

  if (!erroQualquer && qualquerDemo && qualquerDemo.length > 0) {
    return {
      ...qualquerDemo[0],
      isDemoFallback: true,
    };
  }

  return null;
}
