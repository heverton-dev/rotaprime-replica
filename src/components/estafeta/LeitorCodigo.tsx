import { useEffect, useRef, useState, useId, useCallback } from "react";
import { ScanBarcode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/shared";
import type { Html5Qrcode } from "html5-qrcode";

export function suportaLeitor() {
  return typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

async function pararScanner(scanner: Html5Qrcode | null) {
  if (!scanner) return;
  try {
    // getState() retorna: NOT_STARTED=1, SCANNING=2, PAUSED=3
    const state = (scanner as any).getState?.() ?? 0;
    if (state === 2 || state === 3) {
      await scanner.stop();
    }
    scanner.clear();
  } catch {
    // silencioso — o scanner pode já estar parado
    try { scanner.clear(); } catch { /* noop */ }
  }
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
  const [erro, setErro] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lendoRef = useRef(false); // evita double-fire após leitura
  const reactId = useId();
  const idContainer = `leitor-qrcode-${reactId.replace(/:/g, "")}`;

  const onLidoStable = useRef(onLido);
  onLidoStable.current = onLido;

  const fechar = useCallback(() => onAbertoChange(false), [onAbertoChange]);

  useEffect(() => {
    if (!aberto) {
      // Fechar: parar câmara de forma segura
      const scanner = scannerRef.current;
      scannerRef.current = null;
      lendoRef.current = false;
      pararScanner(scanner);
      return;
    }

    // Abrir: iniciar câmara
    setErro(null);
    lendoRef.current = false;
    let cancelado = false;

    const iniciar = async () => {
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");

        if (cancelado) return;

        const scanner = new Html5Qrcode(idContainer, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.ITF,
            Html5QrcodeSupportedFormats.DATA_MATRIX,
          ],
        });

        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 150 } },
          (decodedText) => {
            if (lendoRef.current || cancelado) return;
            const v = decodedText.trim();
            if (!v) return;
            lendoRef.current = true;
            if ("vibrate" in navigator) navigator.vibrate?.(60);
            onLidoStable.current(v);
            // Fechar após leitura — seguro
            pararScanner(scannerRef.current).then(() => {
              scannerRef.current = null;
              if (!cancelado) onAbertoChange(false);
            });
          },
          () => { /* ignorar erros de frame */ }
        );
      } catch {
        if (!cancelado) {
          setErro("Sem acesso à câmara. Permita o acesso ou use o preenchimento manual.");
        }
      }
    };

    // Aguardar DOM renderizar a div antes de montar o scanner
    const t = setTimeout(iniciar, 150);

    return () => {
      cancelado = true;
      clearTimeout(t);
      const scanner = scannerRef.current;
      scannerRef.current = null;
      pararScanner(scanner);
    };
  }, [aberto]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={fechar}
      titulo="Ler código da etiqueta"
      descricao="Aponte a câmara ao código de barras ou QR da etiqueta CTT."
      largura="sm"
      icone={
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/12 text-primary">
          <ScanBarcode className="size-5" />
        </span>
      }
      rodape={
        <Button variant="outline" onClick={fechar}>
          Fechar
        </Button>
      }
    >
      <div className="relative overflow-hidden rounded-md bg-foreground/5 min-h-[300px]">
        <div id={idContainer} className="w-full h-full" />
      </div>
      {erro ? <p className="mt-3 text-sm text-destructive">{erro}</p> : null}
    </Modal>
  );
}
