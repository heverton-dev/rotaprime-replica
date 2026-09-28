import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Polygon, Tooltip } from "react-leaflet";

import type { Freguesia, PoligonoZona, Vertice } from "@/lib/geo/zonaGeo";

export type { Vertice };
export type ZonaDesenho = {
  id: string;
  nome: string;
  cor: string;
  poligonos: PoligonoZona[];
  destacada?: boolean;
};

export type EdicaoFreguesias = {
  cor: string;
  catalogo: readonly Freguesia[];
  selecionadas: readonly string[];
  /** Freguesias de outras zonas (id -> nome da zona); não podem ser escolhidas. */
  ocupadas: ReadonlyMap<string, string>;
  onAlternar: (id: string) => void;
};

/** Mapa de zonas: mostra polígonos; em edição, escolha de freguesias com um clique. */
export function ZonaMapa({
  zonas,
  freguesias,
  altura = 420,
}: {
  zonas: ZonaDesenho[];
  freguesias?: EdicaoFreguesias | undefined;
  altura?: number;
}) {
  const primeiro =
    freguesias?.catalogo.find((f) => freguesias.selecionadas.includes(f.id))?.anel[0] ??
    zonas.find((z) => z.poligonos.length)?.poligonos[0]?.[0]?.[0];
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
          z.poligonos.length ? (
            <Polygon
              key={z.id}
              positions={z.poligonos}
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
        {freguesias
          ? freguesias.catalogo.map((f) => {
              const escolhida = freguesias.selecionadas.includes(f.id);
              const dona = freguesias.ocupadas.get(f.id);
              return (
                <Polygon
                  key={`${f.id}-${escolhida ? 1 : 0}-${dona ?? ""}`}
                  positions={f.anel}
                  pathOptions={
                    escolhida
                      ? {
                          color: freguesias.cor,
                          fillColor: freguesias.cor,
                          fillOpacity: 0.4,
                          weight: 2,
                        }
                      : dona
                        ? {
                            color: "#6b7280",
                            fillColor: "#6b7280",
                            fillOpacity: 0.12,
                            weight: 1,
                            dashArray: "4 4",
                          }
                        : { color: "#374151", fillColor: "#374151", fillOpacity: 0.04, weight: 1 }
                  }
                  eventHandlers={{ click: () => (dona ? undefined : freguesias.onAlternar(f.id)) }}
                >
                  <Tooltip sticky>
                    {f.nome}
                    {dona
                      ? ` — já em ${dona}`
                      : escolhida
                        ? " — clique para retirar"
                        : " — clique para juntar"}
                  </Tooltip>
                </Polygon>
              );
            })
          : null}
      </MapContainer>
    </div>
  );
}
