/**
 * Motor de detecção ultrarrápida de códigos de barras (Multi-Barcode Engine).
 * Usa BarcodeDetector nativo com aceleração por hardware quando disponível,
 * processando múltiplos códigos no mesmo frame (60 FPS).
 */

export interface CodigoDetectado {
  rawValue: string;
  format: string;
  boundingBox?: DOMRectReadOnly;
}

export function suportaBarcodeDetectorNativo(): boolean {
  return typeof window !== "undefined" && "BarcodeDetector" in window;
}

/**
 * Cria ou obtém instância configurada do BarcodeDetector nativo.
 */
export function criarBarcodeDetector(): any | null {
  if (!suportaBarcodeDetectorNativo()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return new (window as any).BarcodeDetector({
      formats: [
        "code_128",
        "code_39",
        "ean_13",
        "ean_8",
        "qr_code",
        "data_matrix",
        "itf",
        "upc_a",
        "upc_e",
      ],
    });
  } catch (err) {
    console.warn("[BarcodeDetector] Falha ao inicializar detector nativo:", err);
    return null;
  }
}

/**
 * Emite bipe sonoro via Web Audio API sem necessidade de arquivos de áudio externos.
 */
export function emitirBeepSucesso(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1760, ctx.currentTime); // Tom agudo agradável (A6)
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {
    // Ignora se o contexto de áudio estiver bloqueado por política de autoplay
  }

  // Vibração tátil no telemóvel (haptic feedback)
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(60);
    } catch {
      // Ignora restrições do navegador
    }
  }
}
