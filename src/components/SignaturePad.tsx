import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

/** Área de assinatura por toque/rato; devolve PNG em base64 (ou null ao limpar). */
export function SignaturePad({ onChange }: { onChange: (png: string | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const desenhando = useRef(false);
  const vazio = useRef(true);

  useEffect(() => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2;
    c.height = r.height * 2;
    const ctx = c.getContext("2d")!;
    ctx.scale(2, 2);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.strokeStyle = getComputedStyle(c).color;
  }, []);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  return (
    <div className="space-y-2">
      <canvas
        ref={ref}
        role="img"
        aria-label="Área para captura de assinatura manuscrita do destinatário"
        tabIndex={0}
        className="h-36 w-full touch-none rounded-md border border-input bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          desenhando.current = true;
          const ctx = e.currentTarget.getContext("2d")!;
          const p = pos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
        }}
        onPointerMove={(e) => {
          if (!desenhando.current) return;
          const ctx = e.currentTarget.getContext("2d")!;
          const p = pos(e);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          vazio.current = false;
        }}
        onPointerUp={(e) => {
          desenhando.current = false;
          if (!vazio.current) onChange(e.currentTarget.toDataURL("image/png"));
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          const c = ref.current!;
          c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
          vazio.current = true;
          onChange(null);
        }}
      >
        Limpar assinatura
      </Button>
    </div>
  );
}
