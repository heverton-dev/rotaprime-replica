import { area } from "@turf/area";
import { intersect } from "@turf/intersect";
import { union } from "@turf/union";
import { featureCollection, multiPolygon, polygon } from "@turf/helpers";
import type { Feature, MultiPolygon, Polygon, Position } from "geojson";

/** [lat, lng] — ordem usada pelo Leaflet. */
export type Vertice = [number, number];
/** Polígono com anel exterior e eventuais buracos (enclaves). */
export type PoligonoZona = Vertice[][];
export type Freguesia = { id: string; nome: string; anel: Vertice[]; codigos_postais?: string[] };
/** Geometria persistida em `zones.poligono` (jsonb). */
export type GeometriaZona = { freguesias: string[]; poligonos: PoligonoZona[] };

const eVertice = (v: unknown): v is Vertice =>
  Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n));

/** Lê `zones.poligono`: formato antigo (lista de vértices) ou `{ freguesias, poligonos }`. */
export function lerGeometria(json: unknown): GeometriaZona {
  if (Array.isArray(json)) {
    const pts = json.filter(eVertice);
    return { freguesias: [], poligonos: pts.length > 2 ? [[pts]] : [] };
  }
  if (json && typeof json === "object") {
    const o = json as { freguesias?: unknown; poligonos?: unknown };
    const freguesias = Array.isArray(o.freguesias)
      ? o.freguesias.filter((f): f is string => typeof f === "string")
      : [];
    const poligonos = Array.isArray(o.poligonos)
      ? (o.poligonos as unknown[])
          .filter(Array.isArray)
          .map((p) =>
            (p as unknown[])
              .filter(Array.isArray)
              .map((anel) => (anel as unknown[]).filter(eVertice)),
          )
          .filter((p) => (p[0]?.length ?? 0) > 2)
      : [];
    return { freguesias, poligonos };
  }
  return { freguesias: [], poligonos: [] };
}

const paraGeo = (anel: Vertice[]): Position[] => {
  const pts = anel.map(([lat, lng]) => [lng, lat]);
  const [p0] = pts;
  const ult = pts[pts.length - 1];
  if (p0 && ult && (p0[0] !== ult[0] || p0[1] !== ult[1])) pts.push([...p0]);
  return pts;
};

const deGeo = (anel: Position[]): Vertice[] => {
  const pts = anel.map((p) => [p[1] ?? 0, p[0] ?? 0] as Vertice);
  return pts.length > 1 ? pts.slice(0, -1) : pts;
};

/** Une as freguesias escolhidas num contorno único (ou vários, se não forem contíguas). */
export function comporFreguesias(
  ids: readonly string[],
  catalogo: readonly Freguesia[],
): PoligonoZona[] {
  const escolhidas = catalogo.filter((f) => ids.includes(f.id) && f.anel.length > 2);
  if (!escolhidas.length) return [];
  const partes = escolhidas.map((f) => polygon([paraGeo(f.anel)]));
  const unido: Feature<Polygon | MultiPolygon> | null =
    partes.length === 1 ? partes[0]! : union(featureCollection(partes));
  if (!unido) return [];
  const g = unido.geometry;
  const coords = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
  return coords.map((p) => p.map(deGeo));
}

/** Freguesias já atribuídas a outras zonas (id da freguesia -> nome da zona). */
export function freguesiasOcupadas(
  zonas: readonly { id: string; nome: string; poligono: unknown }[],
  excluirZonaId?: string,
): Map<string, string> {
  const ocupadas = new Map<string, string>();
  for (const z of zonas) {
    if (z.id === excluirZonaId) continue;
    for (const f of lerGeometria(z.poligono).freguesias) ocupadas.set(f, z.nome);
  }
  return ocupadas;
}

/** Centro aproximado (média dos vértices exteriores) para `centro_lat`/`centro_lng`. */
export function centroGeometria(poligonos: readonly PoligonoZona[]): Vertice | null {
  const pts = poligonos.flatMap((p) => p[0] ?? []);
  if (!pts.length) return null;
  return [
    pts.reduce((s, p) => s + p[0], 0) / pts.length,
    pts.reduce((s, p) => s + p[1], 0) / pts.length,
  ];
}

const normalizarCp = (cp: string) => cp.replace(/\s+/g, "").replace(/-$/, "");

/** Dois códigos postais (ou prefixos, ex.: "1800" e "1800-123") cobrem a mesma área? */
export function cpsSobrepoem(a: string, b: string): boolean {
  const x = normalizarCp(a);
  const y = normalizarCp(b);
  return Boolean(x && y) && (x.startsWith(y) || y.startsWith(x));
}

/** Área mínima (m²) para contar como sobreposição — ignora fronteiras partilhadas. */
const AREA_MINIMA_SOBREPOSICAO = 1_000;

const paraMulti = (poligonos: readonly PoligonoZona[]) =>
  multiPolygon(poligonos.map((p) => p.map(paraGeo)));

export type ZonaExistente = {
  id: string;
  nome: string;
  poligono: unknown;
  codigos_postais: readonly string[];
};

/**
 * Regra de negócio: zonas exclusivas. Cada freguesia, código postal e área do mapa
 * pertence a uma só zona. Devolve a lista de conflitos (vazia = pode guardar).
 */
export function conflitosZona(
  zona: {
    id?: string | undefined;
    freguesias: readonly string[];
    poligonos: readonly PoligonoZona[];
    codigos_postais: readonly string[];
  },
  existentes: readonly ZonaExistente[],
  catalogo: readonly Freguesia[] = [],
): string[] {
  const conflitos: string[] = [];
  const nomeFreguesia = (id: string) => catalogo.find((f) => f.id === id)?.nome ?? id;
  for (const outra of existentes) {
    if (outra.id === zona.id) continue;
    const g = lerGeometria(outra.poligono);
    const freguesias = zona.freguesias.filter((f) => g.freguesias.includes(f));
    if (freguesias.length)
      conflitos.push(`${freguesias.map(nomeFreguesia).join(", ")} já pertence a ${outra.nome}.`);
    const cps = zona.codigos_postais.filter((a) =>
      outra.codigos_postais.some((b) => cpsSobrepoem(a, b)),
    );
    if (cps.length) conflitos.push(`Código postal ${cps.join(", ")} já está em ${outra.nome}.`);
    // Zonas antigas (desenho livre) não têm freguesias: compara a área no mapa.
    if (!g.freguesias.length && g.poligonos.length && zona.poligonos.length) {
      const comum = intersect(
        featureCollection([paraMulti(zona.poligonos), paraMulti(g.poligonos)]),
      );
      if (comum && area(comum) > AREA_MINIMA_SOBREPOSICAO)
        conflitos.push(`A área sobrepõe-se à zona ${outra.nome}.`);
    }
  }
  return conflitos;
}

/**
 * Códigos postais de referência (4 dígitos) para as freguesias de Lisboa.
 * Indexado pelo código oficial DICOFRE (6 dígitos).
 */
export const CODIGOS_POSTAIS_FREGUESIAS: Record<string, string[]> = {
  "110601": ["1300"], // Ajuda
  "110602": ["1300", "1350"], // Alcântara
  "110607": ["1900", "1950"], // Beato
  "110608": ["1500"], // Benfica
  "110610": ["1070"], // Campolide
  "110611": ["1500", "1600"], // Carnide
  "110618": ["1600", "1750"], // Lumiar
  "110621": ["1950"], // Marvila
  "110633": ["1800"], // Olivais
  "110639": ["1500", "1600"], // São Domingos de Benfica
  "110654": ["1700"], // Alvalade
  "110655": ["1000", "1900"], // Areeiro
  "110656": ["1000", "1150"], // Arroios
  "110657": ["1050"], // Avenidas Novas
  "110658": ["1400"], // Belém
  "110659": ["1250", "1350"], // Campo de Ourique
  "110660": ["1200", "1350"], // Estrela
  "110661": ["1200"], // Misericórdia
  "110662": ["1990"], // Parque das Nações
  "110663": ["1170", "1900"], // Penha de França
  "110664": ["1750"], // Santa Clara
  "110665": ["1100"], // Santa Maria Maior
  "110666": ["1250"], // Santo António
  "110667": ["1100", "1170"], // São Vicente
};

/**
 * Devolve a lista de códigos postais únicos para as freguesias indicadas,
 * priorizando propriedades do catálogo e recorrendo à tabela canónica.
 */
export function obterCodigosPostaisDeFreguesias(
  freguesiaIds: readonly string[],
  catalogo: readonly Freguesia[] = [],
): string[] {
  const cpsEncontrados = new Set<string>();

  for (const id of freguesiaIds) {
    const freguesiaCatalogo = catalogo.find((f) => f.id === id);
    const cps =
      freguesiaCatalogo?.codigos_postais ?? CODIGOS_POSTAIS_FREGUESIAS[id] ?? [];
    for (const cp of cps) {
      if (cp.trim()) cpsEncontrados.add(cp.trim());
    }
  }

  return Array.from(cpsEncontrados).sort((a, b) => a.localeCompare(b));
}

/**
 * Sincroniza o texto do campo de códigos postais ao marcar ou desmarcar áreas/freguesias no mapa.
 * Preserva códigos postais inseridos manualmente pelo utilizador e remove apenas
 * aqueles associados exclusivamente às freguesias desmarcadas.
 */
export function sincronizarCodigosPostais(
  cpsTextoAtual: string,
  freguesiasAnteriores: readonly string[],
  novasFreguesias: readonly string[],
  catalogo: readonly Freguesia[] = [],
): string {
  const cpsAtuais = cpsTextoAtual
    .split(/[\s,;]+/)
    .map((c) => c.trim())
    .filter(Boolean);

  const cpsAnteriores = new Set(obterCodigosPostaisDeFreguesias(freguesiasAnteriores, catalogo));
  const cpsNovos = new Set(obterCodigosPostaisDeFreguesias(novasFreguesias, catalogo));

  // Identifica códigos pertencentes apenas às freguesias que foram removidas
  const cpsRemovidos = new Set<string>();
  for (const cp of cpsAnteriores) {
    if (!cpsNovos.has(cp)) {
      cpsRemovidos.add(cp);
    }
  }

  // Mantém os códigos atuais exceto os que foram desmarcados
  const resultado: string[] = [];
  for (const cp of cpsAtuais) {
    if (!cpsRemovidos.has(cp)) {
      resultado.push(cp);
    }
  }

  // Adiciona os novos códigos postais que ainda não estão presentes
  for (const cp of cpsNovos) {
    if (!resultado.includes(cp)) {
      resultado.push(cp);
    }
  }

  return resultado.join(", ");
}
