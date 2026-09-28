import { useCallback, useEffect, useRef, useState } from "react";
import { 
  analisarCinematica, 
  obterOverrideGodGps, 
  type TelemetriaPosicao 
} from "@/lib/telemetria";

export type Coordenada = { lat: number; lng: number; precisao: number };

export type { TelemetriaPosicao };

/** Leitura da posição com atualização contínua, detecção de mock/anomalias e override God */
export function useGeolocalizacao(ativo = true) {
  const [posicao, setPosicao] = useState<Coordenada | null>(null);
  const [telemetria, setTelemetria] = useState<TelemetriaPosicao | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const ultimaAmostraRef = useRef<{ lat: number; lng: number; precisao: number; timestamp: number } | null>(null);

  const processarPosicao = useCallback((p: GeolocationPosition) => {
    // 1. Verificar override do Modo Deus
    const godOverride = obterOverrideGodGps();
    if (godOverride) {
      const coordSimulada: Coordenada = {
        lat: godOverride.lat,
        lng: godOverride.lng,
        precisao: 5,
      };
      setPosicao(coordSimulada);
      setTelemetria({
        ...coordSimulada,
        altitude: 20,
        velocidadeKmh: 0,
        timestamp: Date.now(),
        isMocked: true,
        isGodBypass: true,
        anomalias: {
          velocidadeImpossivel: false,
          precisaoSuspeita: false,
          saltoEspacial: false,
        },
      });
      return;
    }

    const agora = p.timestamp || Date.now();
    const lat = p.coords.latitude;
    const lng = p.coords.longitude;
    const precisao = Math.round(p.coords.accuracy);
    const altitude = p.coords.altitude ?? null;
    const isMocked = Boolean((p as unknown as { isMocked?: boolean }).isMocked);

    const amostraAtual = { lat, lng, precisao, timestamp: agora };
    const analise = analisarCinematica(amostraAtual, ultimaAmostraRef.current);
    ultimaAmostraRef.current = amostraAtual;

    const velCoords = p.coords.speed !== null && p.coords.speed !== undefined
      ? Math.round(p.coords.speed * 3.6 * 10) / 10
      : null;

    const novaCoord: Coordenada = { lat, lng, precisao };
    const novaTelemetria: TelemetriaPosicao = {
      lat,
      lng,
      precisao,
      altitude,
      velocidadeKmh: velCoords ?? analise.velocidadeKmh,
      timestamp: agora,
      isMocked,
      isGodBypass: false,
      anomalias: analise.anomalias,
    };

    setPosicao(novaCoord);
    setTelemetria(novaTelemetria);
    setErro(null);
  }, []);

  useEffect(() => {
    if (!ativo || typeof navigator === "undefined" || !navigator.geolocation) return;

    // Checar se há override ativo imediatamente
    const godOverride = obterOverrideGodGps();
    if (godOverride) {
      processarPosicao({
        coords: {
          latitude: godOverride.lat,
          longitude: godOverride.lng,
          accuracy: 5,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      } as GeolocationPosition);
      return;
    }

    const id = navigator.geolocation.watchPosition(
      processarPosicao,
      () => setErro("Sem acesso à localização do dispositivo."),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [ativo, processarPosicao]);

  const pedir = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      processarPosicao,
      () => setErro("Sem acesso à localização do dispositivo."),
      { enableHighAccuracy: true },
    );
  }, [processarPosicao]);

  return { posicao, telemetria, erro, pedir };
}
