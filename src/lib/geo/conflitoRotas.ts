import { distanciaM } from "@/lib/domain";

export interface RotaConflitoInput {
  id: string;
  nome: string;
  data: string;
  estafeta_id?: string | null;
  vehicle_id?: string | null;
}

export interface ParadaConflitoInput {
  id: string;
  route_id: string;
  lat?: number | null;
  lng?: number | null;
}

export interface ConflitoDetectado {
  tipo: "veiculo_duplicado" | "estafeta_duplicado" | "sobreposicao_geografica";
  mensagem: string;
  rotaConflitanteId: string;
  rotaConflitanteNome: string;
}

/**
 * Analisa uma lista de rotas e paradas e retorna um mapeamento de conflitos por rota.
 */
export function detectarConflitosRotas(
  rotas: RotaConflitoInput[],
  paradas: ParadaConflitoInput[] = [],
): Map<string, ConflitoDetectado[]> {
  const mapaConflitos = new Map<string, ConflitoDetectado[]>();

  const adicionarConflito = (rotaId: string, conflito: ConflitoDetectado) => {
    const lista = mapaConflitos.get(rotaId) ?? [];
    if (!lista.some((c) => c.tipo === conflito.tipo && c.rotaConflitanteId === conflito.rotaConflitanteId)) {
      lista.push(conflito);
      mapaConflitos.set(rotaId, lista);
    }
  };

  // 1. Agrupar por data
  const porData = new Map<string, RotaConflitoInput[]>();
  for (const r of rotas) {
    const d = r.data;
    const l = porData.get(d) ?? [];
    l.push(r);
    porData.set(d, l);
  }

  // 2. Analisar concorrências dentro do mesmo dia
  for (const [_, rotasDoDia] of porData.entries()) {
    for (let i = 0; i < rotasDoDia.length; i++) {
      for (let j = i + 1; j < rotasDoDia.length; j++) {
        const r1 = rotasDoDia[i]!;
        const r2 = rotasDoDia[j]!;

        // A. Conflito de Veículo Duplicado
        if (r1.vehicle_id && r2.vehicle_id && r1.vehicle_id === r2.vehicle_id && r1.vehicle_id !== "nenhum") {
          adicionarConflito(r1.id, {
            tipo: "veiculo_duplicado",
            mensagem: `Carrinha partilhada concorrentemente com "${r2.nome}"`,
            rotaConflitanteId: r2.id,
            rotaConflitanteNome: r2.nome,
          });
          adicionarConflito(r2.id, {
            tipo: "veiculo_duplicado",
            mensagem: `Carrinha partilhada concorrentemente com "${r1.nome}"`,
            rotaConflitanteId: r1.id,
            rotaConflitanteNome: r1.nome,
          });
        }

        // B. Conflito de Estafeta Duplicado
        if (r1.estafeta_id && r2.estafeta_id && r1.estafeta_id === r2.estafeta_id && r1.estafeta_id !== "nenhum") {
          adicionarConflito(r1.id, {
            tipo: "estafeta_duplicado",
            mensagem: `Mesmo estafeta atribuído à rota "${r2.nome}"`,
            rotaConflitanteId: r2.id,
            rotaConflitanteNome: r2.nome,
          });
          adicionarConflito(r2.id, {
            tipo: "estafeta_duplicado",
            mensagem: `Mesmo estafeta atribuído à rota "${r1.nome}"`,
            rotaConflitanteId: r1.id,
            rotaConflitanteNome: r1.nome,
          });
        }

        // C. Conflito de Sobreposição Geográfica (< 350 metros entre paradas de rotas distintas)
        const paradasR1 = paradas.filter((p) => p.route_id === r1.id && p.lat != null && p.lng != null);
        const paradasR2 = paradas.filter((p) => p.route_id === r2.id && p.lat != null && p.lng != null);

        let sobreposicao = false;
        for (const p1 of paradasR1) {
          for (const p2 of paradasR2) {
            const dist = distanciaM(
              { lat: p1.lat!, lng: p1.lng! },
              { lat: p2.lat!, lng: p2.lng! },
            );
            if (dist < 350) {
              sobreposicao = true;
              break;
            }
          }
          if (sobreposicao) break;
        }

        if (sobreposicao) {
          adicionarConflito(r1.id, {
            tipo: "sobreposicao_geografica",
            mensagem: `Sobreposição geográfica de paradas com "${r2.nome}"`,
            rotaConflitanteId: r2.id,
            rotaConflitanteNome: r2.nome,
          });
          adicionarConflito(r2.id, {
            tipo: "sobreposicao_geografica",
            mensagem: `Sobreposição geográfica de paradas com "${r1.nome}"`,
            rotaConflitanteId: r1.id,
            rotaConflitanteNome: r1.nome,
          });
        }
      }
    }
  }

  return mapaConflitos;
}
