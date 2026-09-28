import { distanciaM } from "../domain.ts";

/** Estados de parada já executada no terreno: ficam fixas na ordem. */
export const ESTADOS_FECHADOS = ["concluida", "insucesso"] as const;

/** Acima deste limite o GPS do estafeta deixa de ser «posição atual». */
export const GPS_FRESCO_MIN = 5;

export type Coordenada = { lat: number; lng: number };

export type ParadaRota = {
  id: string;
  ordem: number;
  estado: string;
  lat: number | null;
  lng: number | null;
};

export type PosicaoEstafeta = Coordenada & { updated_at: string };

export type FonteOrigem = "gps_atual" | "ultima_localizacao" | "ultima_parada" | "sem_origem";

export type OrigemReotimizacao = {
  ponto: Coordenada | null;
  fonte: FonteOrigem;
  idadeMin: number | null;
};

export function paradaFechada(estado: string) {
  return (ESTADOS_FECHADOS as readonly string[]).includes(estado);
}

function temCoords(s: ParadaRota): s is ParadaRota & Coordenada {
  return s.lat != null && s.lng != null;
}

/** Uma parada só pode ser movida entre posições ocupadas por paradas ainda abertas. */
export function podeMoverParada(lista: ParadaRota[], de: number, para: number) {
  if (de === para || de < 0 || para < 0 || de >= lista.length || para >= lista.length) return false;
  return !paradaFechada(lista[de]!.estado) && !paradaFechada(lista[para]!.estado);
}

/**
 * Ponto de partida da re-otimização, por ordem de confiança:
 * GPS recente → última localização captada → última parada executada → nenhum.
 */
export function escolherOrigem(
  lista: ParadaRota[],
  posicao: PosicaoEstafeta | null,
  agora: Date = new Date(),
): OrigemReotimizacao {
  if (posicao) {
    const idadeMin = Math.max(0, Math.round((agora.getTime() - new Date(posicao.updated_at).getTime()) / 60000));
    return {
      ponto: { lat: posicao.lat, lng: posicao.lng },
      fonte: idadeMin <= GPS_FRESCO_MIN ? "gps_atual" : "ultima_localizacao",
      idadeMin,
    };
  }
  const ultimaFechada = [...lista].reverse().find((s) => paradaFechada(s.estado) && temCoords(s));
  if (ultimaFechada && temCoords(ultimaFechada)) {
    return { ponto: { lat: ultimaFechada.lat, lng: ultimaFechada.lng }, fonte: "ultima_parada", idadeMin: null };
  }
  return { ponto: null, fonte: "sem_origem", idadeMin: null };
}

/**
 * Nova sequência da rota: paradas fechadas mantêm-se à frente na ordem original;
 * as abertas localizadas seguem o vizinho mais próximo a partir da origem;
 * as abertas sem coordenadas vão para o fim.
 */
export function reotimizarRota<T extends ParadaRota>(lista: T[], origem: Coordenada | null): T[] {
  const ordenada = [...lista].sort((a, b) => a.ordem - b.ordem);
  const fechadas = ordenada.filter((s) => paradaFechada(s.estado));
  const abertas = ordenada.filter((s) => !paradaFechada(s.estado));
  const restantes = abertas.filter(temCoords);
  const semCoords = abertas.filter((s) => !temCoords(s));

  const sequencia: T[] = [];
  let atual: Coordenada | null = origem;
  if (!atual && restantes.length) {
    const primeira = restantes.shift()!;
    sequencia.push(primeira);
    atual = { lat: primeira.lat as number, lng: primeira.lng as number };
  }
  while (restantes.length && atual) {
    let melhor = 0;
    let melhorDist = Infinity;
    restantes.forEach((cand, i) => {
      const d = distanciaM(atual!, { lat: cand.lat as number, lng: cand.lng as number });
      if (d < melhorDist) {
        melhorDist = d;
        melhor = i;
      }
    });
    const prox = restantes.splice(melhor, 1)[0]!;
    sequencia.push(prox);
    atual = { lat: prox.lat as number, lng: prox.lng as number };
  }
  return [...fechadas, ...sequencia, ...semCoords];
}

/** Paradas cuja ordem muda face à sequência nova (ordem 1-based). */
export function alteracoesOrdem<T extends ParadaRota>(nova: T[]) {
  return nova
    .map((s, i) => ({ id: s.id, ordem: i + 1, anterior: s.ordem }))
    .filter((x) => x.ordem !== x.anterior);
}

export function descreverOrigem(o: OrigemReotimizacao) {
  switch (o.fonte) {
    case "gps_atual":
      return "a partir da posição atual do estafeta";
    case "ultima_localizacao":
      return `a partir da última localização captada (há ${o.idadeMin} min)`;
    case "ultima_parada":
      return "sem GPS do estafeta: a partir da última parada executada";
    case "sem_origem":
      return "sem GPS nem paradas executadas: a partir da primeira parada aberta";
  }
}
