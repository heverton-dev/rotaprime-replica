import { useEffect, useRef, useState, useCallback } from "react";
import { X, RotateCcw, Check, PenTool, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface SignatureFullScreenModalProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (pngBase64: string, nomeRecebedor?: string) => void;
  assinaturaAtual?: string | null;
  nomeRecebedor?: string;
  onNomeRecebedorChange?: (nome: string) => void;
  titulo?: string;
  subtitulo?: string;
}

export function SignatureFullScreenModal({
  aberto,
  onFechar,
  onSalvar,
  assinaturaAtual,
  nomeRecebedor = "",
  onNomeRecebedorChange,
  titulo = "Coleta de Assinatura",
  subtitulo,
}: SignatureFullScreenModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const desenhando = useRef(false);
  const [temTracos, setTemTracos] = useState(false);
  const [nomeLocal, setNomeLocal] = useState(nomeRecebedor);

  // Sincronizar nome quando o modal abre
  useEffect(() => {
    if (aberto) {
      setNomeLocal(nomeRecebedor);
      setTemTracos(Boolean(assinaturaAtual));
    }
  }, [aberto, nomeRecebedor, assinaturaAtual]);

  // Travar o scroll do body quando em tela cheia
  useEffect(() => {
    if (!aberto) return;
    const overflowOriginal = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflowOriginal;
    };
  }, [aberto]);

  // Redimensionar e configurar o canvas com alta densidade de pixels
  const configurarCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Cor do traço contrastante com o fundo
    ctx.strokeStyle = "#0f172a"; // slate-900 legível tanto em claro quanto fundo branco

    // Se já havia assinatura e ainda não foi limpa, desenhar como prévia
    if (assinaturaAtual && !temTracos) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
        setTemTracos(true);
      };
      img.src = assinaturaAtual;
    }
  }, [assinaturaAtual, temTracos]);

  useEffect(() => {
    if (!aberto) return;
    // Pequeno delay para garantir que o layout DOM esteja calculado
    const timer = setTimeout(configurarCanvas, 60);
    window.addEventListener("resize", configurarCanvas);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", configurarCanvas);
    };
  }, [aberto, configurarCanvas]);

  function obterPosicao(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function iniciarDesenho(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignora se não for suportado pelo dispositivo
    }
    desenhando.current = true;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = obterPosicao(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function desenhar(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!desenhando.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pos = obterPosicao(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    if (!temTracos) setTemTracos(true);
  }

  function finalizarDesenho(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!desenhando.current) return;
    desenhando.current = false;
    try {
      const canvas = canvasRef.current;
      if (canvas && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
  }

  function limpar() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    setTemTracos(false);
  }

  function salvar() {
    const canvas = canvasRef.current;
    if (!canvas || !temTracos) {
      onFechar();
      return;
    }
    const dataUrl = canvas.toDataURL("image/png");
    if (onNomeRecebedorChange && nomeLocal) {
      onNomeRecebedorChange(nomeLocal);
    }
    onSalvar(dataUrl, nomeLocal.trim() || undefined);
    onFechar();
  }

  if (!aberto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      className="fixed inset-0 z-[100] flex flex-col bg-background text-foreground animate-in fade-in duration-150 select-none"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
            <PenTool className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-tight truncate">{titulo}</h2>
            {subtitulo ? (
              <p className="text-xs text-muted-foreground truncate">{subtitulo}</p>
            ) : (
              <p className="text-xs text-muted-foreground">O cliente assina diretamente no ecrã</p>
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onFechar}
          className="size-9 rounded-full shrink-0"
          aria-label="Fechar"
        >
          <X className="size-5" />
        </Button>
      </div>

      {/* Nome do Destinatário/Recebedor */}
      <div className="bg-muted/30 border-b border-border px-4 py-2 flex items-center gap-2">
        <User className="size-4 text-muted-foreground shrink-0" />
        <Label htmlFor="nome-recebedor-modal" className="text-xs font-medium whitespace-nowrap text-muted-foreground">
          Quem assina:
        </Label>
        <Input
          id="nome-recebedor-modal"
          value={nomeLocal}
          onChange={(e) => {
            setNomeLocal(e.target.value);
            onNomeRecebedorChange?.(e.target.value);
          }}
          placeholder="Nome legível de quem recebeu (opcional)"
          className="h-8 text-xs bg-background"
        />
      </div>

      {/* Área de Assinatura Tela Cheia */}
      <div className="relative flex-1 bg-white flex flex-col justify-center items-center overflow-hidden touch-none">
        {/* Marca d'água / Orientação ao toque */}
        {!temTracos && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <PenTool className="size-12 mb-3 stroke-[1.5] opacity-40 animate-pulse" />
            <p className="text-sm font-semibold text-slate-500">
              Assine com o dedo ou caneta nesta área
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Ecrã completo dedicado para máxima clareza e fidelidade jurídica.
            </p>
          </div>
        )}

        {/* Linha guia de assinatura */}
        <div className="pointer-events-none absolute bottom-16 left-8 right-8 border-b-2 border-dashed border-slate-300 flex items-center justify-between text-[11px] text-slate-400 font-mono pb-1">
          <span>X Assinatura</span>
          <span>Base Legal ACT / CTT</span>
        </div>

        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Área de recolha de assinatura digital em tela cheia"
          tabIndex={0}
          className="absolute inset-0 size-full cursor-crosshair touch-none"
          onPointerDown={iniciarDesenho}
          onPointerMove={desenhar}
          onPointerUp={finalizarDesenho}
          onPointerCancel={finalizarDesenho}
        />
      </div>

      {/* Rodapé de Ações */}
      <div className="border-t border-border bg-card p-3 sm:p-4 flex items-center justify-between gap-3 shadow-lg">
        <Button
          type="button"
          variant="outline"
          onClick={limpar}
          disabled={!temTracos}
          className="touch-target gap-1.5 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 border-border"
        >
          <RotateCcw className="size-4" /> Limpar
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onFechar}
            className="touch-target text-xs"
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant="default"
            onClick={salvar}
            disabled={!temTracos}
            className="touch-target gap-2 font-bold px-5 bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Check className="size-4" /> Confirmar Assinatura
          </Button>
        </div>
      </div>
    </div>
  );
}
