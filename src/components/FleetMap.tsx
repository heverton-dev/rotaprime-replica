import "leaflet/dist/leaflet.css";
import { divIcon, latLngBounds } from "leaflet";
import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Tooltip,
  useMap,
} from "react-leaflet";
import { Maximize2, Minimize2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MAP_COLORS, resolverCor } from "@/shared/tones";
import { useVersaoTema } from "@/shared/hooks/useVersaoTema";

function RecalcularTamanhoMap({ expandido }: { expandido: boolean }) {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [expandido, map]);
  return null;
}

function AjustarLimites({ pontos }: { pontos: MapPonto[] }) {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
      if (!pontos.length) return;
      const validos = pontos.filter(
        (p) => p.lat != null && p.lng != null && !isNaN(p.lat) && !isNaN(p.lng),
      );
      if (!validos.length) return;
      if (validos.length === 1) {
        map.setView([validos[0]!.lat, validos[0]!.lng], 14);
        return;
      }
      const limites = latLngBounds(validos.map((p) => [p.lat, p.lng]));
      map.fitBounds(limites, { padding: [30, 30], maxZoom: 16 });
    }, 200);
    return () => clearTimeout(timer);
  }, [pontos, map]);
  return null;
}

export type MapPonto = {
  id: string;
  lat: number;
  lng: number;
  titulo: string;
  subtitulo?: string;
  cor: string;
  tipo?: "parada" | "estafeta" | "carrinha";
  fotoUrl?: string | null;
  iniciais?: string;
  onClick?: () => void;
  alerta?: boolean;
  ordem?: number;
  estadoSinal?: "ativo" | "sem_sinal" | "fora_turno";
};

function iconeCarrinha(ponto: MapPonto) {
  const elemento = document.createElement("div");
  elemento.style.width = "32px";
  elemento.style.height = "32px";
  elemento.style.borderRadius = "50%";
  elemento.style.backgroundColor = "#2563eb";
  elemento.style.color = "#ffffff";
  elemento.style.display = "flex";
  elemento.style.alignItems = "center";
  elemento.style.justifyContent = "center";
  elemento.style.border = "2.5px solid #ffffff";
  elemento.style.boxShadow = "0 3px 8px rgba(0,0,0,0.35)";
  elemento.style.cursor = "pointer";

  elemento.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>
      <path d="M15 18H9"/>
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>
      <circle cx="17" cy="18.5" r="2.5"/>
      <circle cx="7" cy="18.5" r="2.5"/>
    </svg>
  `;

  return divIcon({
    html: elemento,
    className: "",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
}

function iconeEstafeta(ponto: MapPonto) {
  const elemento = document.createElement("div");
  const estado = ponto.estadoSinal ?? "ativo";

  const classes = ["courier-map-marker"];
  if (ponto.alerta) {
    classes.push("courier-map-marker--alerta");
  }

  if (estado === "fora_turno") {
    classes.push("courier-map-marker--fora-turno");
  } else if (estado === "sem_sinal") {
    classes.push("courier-map-marker--sem-sinal");
  } else {
    classes.push("courier-map-marker--ativo");
  }

  elemento.className = classes.join(" ");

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

  // Ícone de Wi-Fi cortado para estafeta sem sinal
  if (estado === "sem_sinal") {
    const badgeWifi = document.createElement("div");
    badgeWifi.className = "courier-badge-wifioff";
    badgeWifi.title = "Sem sinal GPS";
    badgeWifi.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <line x1="2" x2="22" y1="2" y2="22"></line>
        <path d="M8.5 16.429a5 5 0 0 1 7 0"></path>
        <path d="M5 12.859a10 10 0 0 1 5.17-2.69"></path>
        <path d="M19 12.859a10 10 0 0 0-2.007-1.523"></path>
        <path d="M2 8.82a15 15 0 0 1 4.177-2.643"></path>
        <path d="M22 8.82a15 15 0 0 0-11.288-3.764"></path>
        <line x1="12" x2="12.01" y1="20" y2="20"></line>
      </svg>
    `;
    elemento.appendChild(badgeWifi);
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
  permiteExpandir = true,
  tituloModal,
  descricaoModal,
  className,
}: {
  pontos: MapPonto[];
  ligar?: boolean;
  altura?: number;
  permiteExpandir?: boolean;
  tituloModal?: string;
  descricaoModal?: string;
  className?: string;
}) {
  useVersaoTema();
  const [expandido, setExpandido] = useState(false);
  const centro: [number, number] = pontos.length
    ? [pontos[0]!.lat, pontos[0]!.lng]
    : [38.7223, -9.1393];

  const [trajetoViario, setTrajetoViario] = useState<[number, number][]>([]);

  // Travar o scroll da página enquanto em tela cheia
  useEffect(() => {
    if (!expandido) return;
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpandido(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflowOriginal;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expandido]);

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
      className={cn(
        expandido
          ? "fixed inset-0 z-[100] h-[100dvh] w-screen bg-background flex flex-col overflow-hidden animate-in fade-in duration-150"
          : "relative isolate z-0 overflow-hidden rounded-lg border border-border",
        className,
      )}
      style={expandido ? undefined : { height: altura, width: "100%" }}
    >
      {expandido ? (
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2.5 shadow-xs z-10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary shrink-0">
              <MapPin className="size-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate leading-tight">
                {tituloModal || "Mapa Detalhado da Rota"}
              </h3>
              <p className="text-[11px] text-muted-foreground truncate">
                {descricaoModal || `${pontos.length} parada(s) sinalizada(s) no percurso`}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpandido(false)}
            className="h-8 gap-1.5 text-xs font-semibold shrink-0"
            title="Fechar tela cheia e voltar"
            aria-label="Fechar tela cheia e voltar"
          >
            <Minimize2 className="size-3.5" />
            <span>Fechar e Voltar</span>
          </Button>
        </div>
      ) : permiteExpandir ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setExpandido(true)}
          className="absolute top-2.5 right-2.5 z-[400] h-8 gap-1.5 bg-background/90 text-xs shadow-md backdrop-blur-sm border border-border hover:bg-background"
          title="Expandir mapa em tela cheia"
          aria-label="Expandir mapa em tela cheia"
        >
          <Maximize2 className="size-3.5 text-primary" />
          <span className="font-semibold text-[11px]">Tela Cheia</span>
        </Button>
      ) : null}

      <div className={expandido ? "relative flex-1 w-full h-full overflow-hidden" : "size-full"}>
        <MapContainer
          center={centro}
          zoom={13}
          scrollWheelZoom={expandido}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecalcularTamanhoMap expandido={expandido} />
          <AjustarLimites pontos={pontos} />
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
          ) : p.tipo === "carrinha" ? (
            <Marker
              key={p.id}
              zIndexOffset={1000}
              position={[p.lat, p.lng]}
              icon={iconeCarrinha(p)}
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
    </div>
  );
}
