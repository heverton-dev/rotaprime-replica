import "leaflet/dist/leaflet.css";
import { divIcon } from "leaflet";
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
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
  ordem?: number;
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

function iconeParada(ponto: MapPonto) {
  const elemento = document.createElement("div");
  const hexCor = resolverCor(ponto.cor);
  
  elemento.style.backgroundColor = hexCor;
  elemento.style.color = "#fff";
  elemento.style.borderRadius = "50%";
  elemento.style.width = "28px";
  elemento.style.height = "28px";
  elemento.style.display = "flex";
  elemento.style.alignItems = "center";
  elemento.style.justifyContent = "center";
  elemento.style.fontWeight = "bold";
  elemento.style.fontSize = "12px";
  elemento.style.border = "2px solid white";
  elemento.style.boxShadow = "0 2px 5px rgba(0,0,0,0.3)";
  
  if (ponto.ordem !== undefined) {
    elemento.textContent = ponto.ordem.toString();
  }

  return divIcon({
    html: elemento,
    className: "", // Remove a classe default transparente
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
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
  useVersaoTema();
  const centro: [number, number] = pontos.length
    ? [pontos[0]!.lat, pontos[0]!.lng]
    : [38.7223, -9.1393];

  const [trajetoViario, setTrajetoViario] = useState<[number, number][]>([]);

  useEffect(() => {
    if (!ligar || pontos.length < 2) {
      setTrajetoViario([]);
      return;
    }

    const buscarRotaOSRM = async () => {
      try {
        // Formato OSRM: lon,lat;lon,lat
        const coordinates = pontos
          .map((p) => `${p.lng},${p.lat}`)
          .join(";");
        
        const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error("Erro ao buscar rota OSRM");
        
        const data = await response.json();
        
        if (data.routes && data.routes.length > 0) {
          // OSRM retorna GeoJSON em [lng, lat], o Leaflet Polyline precisa de [lat, lng]
          const coords = data.routes[0].geometry.coordinates;
          const rotaLatLgn = coords.map((c: [number, number]) => [c[1], c[0]] as [number, number]);
          setTrajetoViario(rotaLatLgn);
        } else {
          // Fallback para linhas retas
          setTrajetoViario(pontos.map((p) => [p.lat, p.lng] as [number, number]));
        }
      } catch (err) {
        console.error("Erro ao desenhar trajeto viário OSRM", err);
        // Fallback
        setTrajetoViario(pontos.map((p) => [p.lat, p.lng] as [number, number]));
      }
    };

    buscarRotaOSRM();
  }, [pontos, ligar]);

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
        {ligar && trajetoViario.length > 1 ? (
          <Polyline
            positions={trajetoViario}
            pathOptions={{ color: resolverCor(MAP_COLORS.polyline), weight: 4, opacity: 0.7 }}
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
            <Marker
              key={p.id}
              position={[p.lat, p.lng]}
              icon={iconeParada(p)}
              zIndexOffset={400}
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
            </Marker>
          ),
        )}
      </MapContainer>
    </div>
  );
}
