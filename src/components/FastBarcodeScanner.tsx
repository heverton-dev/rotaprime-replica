import { useState, useRef, useEffect, useCallback } from "react";
import { Camera, Flashlight, X, Check, Volume2, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/shared";
import { toast } from "sonner";
import {
  suportaBarcodeDetectorNativo,
  criarBarcodeDetector,
  emitirBeepSucesso,
  type CodigoDetectado,
} from "@/lib/barcode/detector";

export function FastBarcodeScanner({
  aberto,
  onAbertoChange,
  onCodigosDetectados,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  onCodigosDetectados: (codigos: string[]) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const [bipados, setBipados] = useState<string[]>([]);
  const [lanternaAtiva, setLanternaAtiva] = useState(false);
  const [iniciandoCamera, setIniciandoCamera] = useState(false);

  const pararStream = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const iniciarCamera = useCallback(async () => {
    try {
      setIniciandoCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const detector = criarBarcodeDetector();

      const loopDeteccao = async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) {
          animFrameRef.current = requestAnimationFrame(loopDeteccao);
          return;
        }

        if (detector) {
          try {
            const barcodes: CodigoDetectado[] = await detector.detect(videoRef.current);
            if (barcodes && barcodes.length > 0) {
              const novos: string[] = [];
              for (const b of barcodes) {
                const val = b.rawValue?.trim();
                if (val && !bipados.includes(val)) {
                  novos.push(val);
                }
              }

              if (novos.length > 0) {
                emitirBeepSucesso();
                setBipados((prev) => [...prev, ...novos]);
                toast.success(`${novos.length} código(s) lido(s)!`);
              }
            }
          } catch {
            // Ignora falhas temporárias em frames individuais
          }
        }

        animFrameRef.current = requestAnimationFrame(loopDeteccao);
      };

      animFrameRef.current = requestAnimationFrame(loopDeteccao);
    } catch (err) {
      console.error("[FastBarcodeScanner] Erro ao acessar câmera:", err);
      toast.error("Não foi possível aceder à câmara.");
    } finally {
      setIniciandoCamera(false);
    }
  }, [bipados]);

  useEffect(() => {
    if (aberto) {
      setBipados([]);
      void iniciarCamera();
    } else {
      pararStream();
    }
    return () => pararStream();
  }, [aberto, iniciarCamera, pararStream]);

  async function alternarLanterna() {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && "applyConstraints" in track) {
      try {
        const nova = !lanternaAtiva;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (track as any).applyConstraints({ advanced: [{ torch: nova }] });
        setLanternaAtiva(nova);
      } catch {
        toast.info("Lanterna não suportada neste dispositivo.");
      }
    }
  }

  function concluir() {
    onCodigosDetectados(bipados);
    onAbertoChange(false);
  }

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo="Bipagem Contínua Multi-Etiqueta"
      descricao="Aponte a câmara para uma ou várias etiquetas simultaneamente. O leitor decodifica em tempo real."
      largura="md"
      rodape={
        <div className="flex w-full items-center justify-between">
          <span className="text-xs text-muted-foreground font-semibold">
            {bipados.length} código(s) bipado(s)
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onAbertoChange(false)}>
              Cancelar
            </Button>
            <Button onClick={concluir} disabled={bipados.length === 0}>
              Importar {bipados.length} Códigos
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-3 py-2">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black flex items-center justify-center">
          {iniciandoCamera && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 text-white">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="mt-2 text-xs">A iniciar câmara com alta velocidade...</p>
            </div>
          )}

          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />

          {/* Mira e overlay visual */}
          <div className="pointer-events-none absolute inset-6 rounded-lg border-2 border-dashed border-primary/70 animate-pulse flex items-center justify-center">
            <span className="bg-black/50 text-[11px] text-white/90 px-3 py-1 rounded-full backdrop-blur-sm">
              Enquadre as etiquetas
            </span>
          </div>

          {/* Controle de Lanterna */}
          <button
            type="button"
            onClick={alternarLanterna}
            className={`absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full backdrop-blur-md transition-all ${
              lanternaAtiva ? "bg-amber-500 text-black shadow-lg" : "bg-black/50 text-white hover:bg-black/70"
            }`}
          >
            <Flashlight className="size-5" />
          </button>
        </div>

        {/* Lista dos códigos bipados ao vivo */}
        {bipados.length > 0 && (
          <div className="space-y-1.5 max-h-36 overflow-y-auto rounded-lg border border-border p-2 bg-muted/20">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Códigos Capturados Nesta Sessão:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {bipados.map((c, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary"
                >
                  <Check className="size-3" /> {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
