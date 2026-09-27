import "leaflet/dist/leaflet.css";
import { divIcon } from "leaflet";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Marker,
  Popup,
  Polyline,
  Tooltip,
} from "react-leaflet";
import { MAP_COLORS, resolverCor } from "@/shared/tones";
import { useVersaoTema } from "@/shared/hooks/useVersaoTema";

export type MapPonto = {
  id: string;
  lat: number;
  lng: number;
  titulo: string;
  subtitulo?: string;
  cor: string;
  tipo?: "parada" | "estafeta";
  fotoUrl?: string | null;
  iniciais?: string;
  onClick?: () => void;
  alerta?: boolean;
};

function iconeEstafeta(ponto: MapPonto) {
  const elemento = document.createElement("div");
  elemento.className = ponto.alerta
    ? "courier-map-marker courier-map-marker--alerta"
    : "courier-map-marker";

  if (ponto.fotoUrl) {
    const imagem = document.createElement("img");
    imagem.src = ponto.fotoUrl;
    imagem.alt = "";
    elemento.appendChild(imagem);
  } else {
    const iniciais = document.createElement("span");
    iniciais.textContent = ponto.iniciais ?? "E";
    elemento.appendChild(iniciais);
  }

  return divIcon({
    html: elemento,
    className: "courier-map-icon",
    iconSize: [48, 48],
    iconAnchor: [24, 24],
    tooltipAnchor: [0, -26],
  });
}

export function FleetMap({
  pontos,
  ligar = false,
  altura = 360,
}: {
  pontos: MapPonto[];
  ligar?: boolean;
  altura?: number;
}) {
  // Redesenha as cores (tokens) quando o tema muda.
  useVersaoTema();
  const centro: [number, number] = pontos.length
    ? [pontos[0]!.lat, pontos[0]!.lng]
    : [38.7223, -9.1393];

  return (
    <div
      className="relative isolate z-0 overflow-hidden rounded-lg border border-border"
      style={{ height: altura, width: "100%" }}
    >
      <MapContainer
        center={centro}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {ligar && pontos.length > 1 ? (
          <Polyline
            positions={pontos.map((p) => [p.lat, p.lng] as [number, number])}
            pathOptions={{ color: resolverCor(MAP_COLORS.polyline), weight: 3, opacity: 0.6 }}
          />
        ) : null}
        {pontos.map((p) =>
          p.tipo === "estafeta" ? (
            <Marker
              key={p.id}
              zIndexOffset={p.alerta ? 1000 : 500}
              position={[p.lat, p.lng]}
              icon={iconeEstafeta(p)}
              {...(p.onClick ? { eventHandlers: { click: p.onClick } } : {})}
              keyboard={Boolean(p.onClick)}
              title={`Ver rota de ${p.titulo}`}
            >
              <Tooltip direction="top">
                <strong>{p.titulo}</strong>
                {p.subtitulo ? (
                  <>
                    <br />
                    {p.subtitulo}
                  </>
                ) : null}
              </Tooltip>
            </Marker>
          ) : (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={9}
              pathOptions={{
                color: resolverCor(p.cor),
                fillColor: resolverCor(p.cor),
                fillOpacity: 0.85,
                weight: 2,
              }}
            >
              <Popup>
                <strong>{p.titulo}</strong>
                {p.subtitulo ? (
                  <>
                    <br />
                    {p.subtitulo}
                  </>
                ) : null}
              </Popup>
            </CircleMarker>
          ),
        )}
      </MapContainer>
    </div>
  );
}
