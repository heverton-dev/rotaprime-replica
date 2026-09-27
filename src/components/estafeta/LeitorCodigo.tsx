import { useEffect, useRef, useState } from "react";
import { ScanBarcode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/shared";

type Detetor = {
  detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]>;
};
type DetetorCtor = new (opts?: { formats?: string[] }) => Detetor;

/** Leitor de códigos de barras/QR com a câmara (API BarcodeDetector quando disponível). */
export function suportaLeitor() {
  return (
    typeof window !== "undefined" &&
    "BarcodeDetector" in window &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

export function LeitorCodigo({
  aberto,
  onAbertoChange,
  onLido,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  onLido: (codigo: string) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ultimo, setUltimo] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) return;
    let ativo = true;
    let stream: MediaStream | null = null;
    let temporizador = 0;
    setErro(null);
    setUltimo(null);
    (async () => {
      if (!suportaLeitor()) {
        setErro("Este navegador não lê códigos com a câmara. Escreva o código manualmente.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (!ativo || !video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const Ctor = (window as unknown as { BarcodeDetector: DetetorCtor }).BarcodeDetector;
        const detetor = new Ctor({
          formats: ["code_128", "code_39", "ean_13", "ean_8", "qr_code", "itf", "data_matrix"],
        });
        const ler = async () => {
          if (!ativo || !video.current) return;
          try {
            const r = await detetor.detect(video.current);
            const v = r[0]?.rawValue?.trim();
            if (v) {
              setUltimo(v);
              if ("vibrate" in navigator) navigator.vibrate?.(60);
              onLido(v);
              onAbertoChange(false);
              return;
            }
          } catch {
            /* frame inválido; tenta o próximo */
          }
          temporizador = window.setTimeout(() => void ler(), 250);
        };
        void ler();
      } catch {
        setErro("Sem acesso à câmara. Permita a câmara nas definições ou escreva o código.");
      }
    })();
    return () => {
      ativo = false;
      window.clearTimeout(temporizador);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [aberto, onAbertoChange, onLido]);

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo="Ler código da etiqueta"
      descricao="Aponte a câmara ao código de barras ou QR da etiqueta CTT."
      largura="sm"
      icone={
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/12 text-primary">
          <ScanBarcode className="size-5" />
        </span>
      }
      rodape={
        <Button variant="outline" onClick={() => onAbertoChange(false)}>
          Fechar
        </Button>
      }
    >
      <div className="relative overflow-hidden rounded-md bg-foreground/90">
        <video ref={video} className="aspect-[3/4] w-full object-cover" muted playsInline />
        <div className="pointer-events-none absolute inset-x-8 top-1/2 h-24 -translate-y-1/2 rounded-md border-2 border-primary/80 shadow-[0_0_0_9999px_oklch(0_0_0/0.35)]" />
      </div>
      {erro ? <p className="mt-3 text-sm text-destructive">{erro}</p> : null}
      {ultimo ? (
        <p className="mt-3 text-sm">
          Lido: <span className="numeric-data">{ultimo}</span>
        </p>
      ) : null}
    </Modal>
  );
}
