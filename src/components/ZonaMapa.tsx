import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Polygon,
  CircleMarker,
  Tooltip,
  useMapEvents,
} from "react-leaflet";

export type Vertice = [number, number];
export type ZonaDesenho = {
  id: string;
  nome: string;
  cor: string;
  poligono: Vertice[];
  destacada?: boolean;
};

function Cliques({ onClique }: { onClique: (v: Vertice) => void }) {
  useMapEvents({ click: (e) => onClique([e.latlng.lat, e.latlng.lng]) });
  return null;
}

/** Mapa de zonas: mostra polígonos e, em modo de edição, acrescenta vértices com um clique. */
export function ZonaMapa({
  zonas,
  edicao,
  altura = 420,
}: {
  zonas: ZonaDesenho[];
  edicao?: { cor: string; vertices: Vertice[]; onChange: (v: Vertice[]) => void } | undefined;
  altura?: number;
}) {
  const primeiro = edicao?.vertices[0] ?? zonas.find((z) => z.poligono.length)?.poligono[0];
  const centro: Vertice = primeiro ?? [38.7223, -9.1393];
  return (
    <div
      className="relative isolate z-0 overflow-hidden rounded-lg border border-border"
      style={{ height: altura }}
    >
      <MapContainer
        center={centro}
        zoom={12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {zonas.map((z) =>
          z.poligono.length > 2 ? (
            <Polygon
              key={z.id}
              positions={z.poligono}
              pathOptions={{
                color: z.cor,
                fillColor: z.cor,
                fillOpacity: z.destacada ? 0.35 : 0.15,
                weight: z.destacada ? 3 : 2,
              }}
            >
              <Tooltip sticky>{z.nome}</Tooltip>
            </Polygon>
          ) : null,
        )}
        {edicao ? (
          <>
            <Cliques onClique={(v) => edicao.onChange([...edicao.vertices, v])} />
            {edicao.vertices.length > 1 ? (
              <Polygon
                positions={edicao.vertices}
                pathOptions={{
                  color: edicao.cor,
                  fillColor: edicao.cor,
                  fillOpacity: 0.3,
                  dashArray: "6 4",
                }}
              />
            ) : null}
            {edicao.vertices.map((v, i) => (
              <CircleMarker
                key={i}
                center={v}
                radius={6}
                pathOptions={{ color: edicao.cor, fillColor: edicao.cor, fillOpacity: 1 }}
                eventHandlers={{
                  click: (e) => {
                    e.originalEvent.stopPropagation();
                    edicao.onChange(edicao.vertices.filter((_, j) => j !== i));
                  },
                }}
              >
                <Tooltip>Vértice {i + 1} — clique para remover</Tooltip>
              </CircleMarker>
            ))}
          </>
        ) : null}
      </MapContainer>
    </div>
  );
}
