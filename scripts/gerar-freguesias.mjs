// Gera src/lib/geo/freguesias-<municipio>.json a partir dos limites CAOP (DGT) servidos pelo geoapi.pt,
// recortados pela linha de costa do OpenStreetMap (a CAOP estende os limites até ao meio do rio/mar).
// Uso: node scripts/gerar-freguesias.mjs Lisboa   (COSTA_CACHE=ficheiro.json reutiliza a costa descarregada)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { area } from "@turf/area";
import { difference } from "@turf/difference";
import { featureCollection, polygon } from "@turf/helpers";

const municipio = process.argv[2] ?? "Lisboa";
const url = `https://json.geoapi.pt/municipio/${encodeURIComponent(municipio)}/freguesias`;
const res = await fetch(url);
if (!res.ok) throw new Error(`geoapi.pt respondeu ${res.status} para ${url}`);
const dados = await res.json();
const features = dados?.geojsons?.freguesias;
if (!Array.isArray(features) || !features.length) throw new Error("Sem geojsons de freguesias.");
for (const f of features) {
  if (f.geometry.type !== "Polygon") throw new Error(`Geometria não suportada: ${f.geometry.type}`);
}

// Caixa de trabalho: extensão do município com margem (lng/lat, GeoJSON).
const todos = features.flatMap((f) => f.geometry.coordinates[0]);
const M = 0.02;
const caixa = {
  oeste: Math.min(...todos.map((p) => p[0])) - M,
  este: Math.max(...todos.map((p) => p[0])) + M,
  sul: Math.min(...todos.map((p) => p[1])) - M,
  norte: Math.max(...todos.map((p) => p[1])) + M,
};

async function linhaDeCosta() {
  const cache = process.env.COSTA_CACHE;
  if (cache && existsSync(cache)) return JSON.parse(readFileSync(cache, "utf8"));
  const q = `[out:json][timeout:90];way["natural"="coastline"](${caixa.sul},${caixa.oeste},${caixa.norte},${caixa.este});out geom;`;
  for (const servidor of [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  ]) {
    const r = await fetch(servidor, {
      method: "POST",
      signal: AbortSignal.timeout(90_000),
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "rotaprime-dev/1.0",
      },
      body: `data=${encodeURIComponent(q)}`,
    }).catch(() => null);
    if (r?.ok && (r.headers.get("content-type") ?? "").includes("json")) {
      const { elements } = await r.json();
      if (cache) writeFileSync(cache, JSON.stringify(elements));
      return elements;
    }
  }
  throw new Error("Overpass indisponível.");
}

/** Encadeia os troços de costa pelos extremos (a costa OSM tem terra à esquerda). */
function encadear(vias) {
  const k = (p) => `${p.lat.toFixed(7)},${p.lon.toFixed(7)}`;
  const porInicio = new Map(vias.map((v) => [k(v.geometry[0]), v]));
  const fins = new Set(vias.map((v) => k(v.geometry.at(-1))));
  const cadeias = [];
  for (const cabeca of vias.filter((v) => !fins.has(k(v.geometry[0])))) {
    const pts = [];
    const vistos = new Set();
    for (let v = cabeca; v && !vistos.has(v.id); v = porInicio.get(k(v.geometry.at(-1)))) {
      vistos.add(v.id);
      pts.push(...(pts.length ? v.geometry.slice(1) : v.geometry).map((p) => [p.lon, p.lat]));
    }
    cadeias.push(pts);
  }
  return cadeias;
}

const dentro = ([x, y]) => x > caixa.oeste && x < caixa.este && y > caixa.sul && y < caixa.norte;
const encostar = ([x, y]) => {
  const d = [x - caixa.oeste, caixa.este - x, y - caixa.sul, caixa.norte - y];
  const i = d.indexOf(Math.min(...d));
  return i === 0
    ? [caixa.oeste, y]
    : i === 1
      ? [caixa.este, y]
      : i === 2
        ? [x, caixa.sul]
        : [x, caixa.norte];
};
// Posição no perímetro da caixa, no sentido horário a partir do canto NO.
const W = () => caixa.este - caixa.oeste;
const H = () => caixa.norte - caixa.sul;
const perimetro = ([x, y]) => {
  if (y === caixa.norte) return x - caixa.oeste;
  if (x === caixa.este) return W() + (caixa.norte - y);
  if (y === caixa.sul) return W() + H() + (caixa.este - x);
  return 2 * W() + H() + (y - caixa.sul);
};
const cantos = () => [
  [W(), [caixa.este, caixa.norte]],
  [W() + H(), [caixa.este, caixa.sul]],
  [2 * W() + H(), [caixa.oeste, caixa.sul]],
  [2 * W() + 2 * H(), [caixa.oeste, caixa.norte]],
];

/** Troços da costa dentro da caixa, com extremos encostados ao perímetro. */
function trocos(cadeia) {
  const res = [];
  let atual = null;
  cadeia.forEach((p, i) => {
    if (dentro(p)) {
      if (!atual) atual = [encostar(cadeia[i - 1] ?? p)];
      atual.push(p);
    } else if (atual) {
      atual.push(encostar(p));
      res.push(atual);
      atual = null;
    }
  });
  if (atual) {
    atual.push(encostar(atual.at(-1)));
    res.push(atual);
  }
  return res;
}

/** Polígonos de água: cada troço (terra à esquerda) liga ao próximo pelo perímetro, no sentido horário. */
function aguas(cadeias) {
  const P = 2 * W() + 2 * H();
  const todos = cadeias.flatMap(trocos).map((t) => ({
    t,
    entrada: perimetro(t[0]),
    saida: perimetro(t.at(-1)),
  }));
  const usados = new Set();
  const poligonos = [];
  for (const inicio of todos) {
    if (usados.has(inicio)) continue;
    const anel = [];
    let atual = inicio;
    while (atual && !usados.has(atual)) {
      usados.add(atual);
      anel.push(...atual.t);
      // Próxima entrada no sentido horário a partir desta saída.
      const dist = (x) => (x.entrada - atual.saida + P) % P;
      const proximo = todos
        .filter((x) => !usados.has(x) || x === inicio)
        .sort((x, y) => dist(x) - dist(y))[0];
      const s = atual.saida;
      const e = s + dist(proximo);
      for (const volta of [0, P]) {
        for (const [pos, canto] of cantos())
          if (pos + volta > s && pos + volta < e) anel.push(canto);
      }
      atual = proximo;
    }
    anel.push(anel[0]);
    poligonos.push(polygon([anel]));
  }
  return poligonos;
}

const massasDeAgua = aguas(encadear(await linhaDeCosta()));
const r5 = (n) => Math.round(n * 1e5) / 1e5;

const freguesias = features
  .map((f) => {
    let geo = polygon(f.geometry.coordinates.slice(0, 1));
    for (const w of massasDeAgua) geo = difference(featureCollection([geo, w])) ?? geo;
    // Após o recorte fica a maior parte em terra (descarta ilhotas e restos de cais).
    const partes =
      geo.geometry.type === "Polygon" ? [geo.geometry.coordinates] : geo.geometry.coordinates;
    const maior = partes.map((c) => ({ c, a: area(polygon(c)) })).sort((x, y) => y.a - x.a)[0].c;
    return {
      id: String(f.properties.dtmnfr),
      nome: String(f.properties.Freguesia ?? f.properties.nome),
      // Leaflet usa [lat, lng]; GeoJSON usa [lng, lat]. Só o anel exterior.
      anel: maior[0].map(([lng, lat]) => [r5(lat), r5(lng)]),
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const saida = {
  fonte:
    "CAOP (Direção-Geral do Território) via geoapi.pt; recorte pela linha de costa © OpenStreetMap (ODbL)",
  municipio: dados.nome,
  freguesias,
};
const destino = `src/lib/geo/freguesias-${municipio.toLowerCase()}.json`;
writeFileSync(destino, JSON.stringify(saida) + "\n");
console.log(
  `${freguesias.length} freguesias -> ${destino} (${massasDeAgua.length} massas de água recortadas)`,
);
