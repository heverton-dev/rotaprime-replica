import { useRef, useState } from "react";
import { Camera, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { comprimirImagem } from "../imagem";

/**
 * Captura/seleção de fotografia com compressão no aparelho e pré-visualização.
 * `capturar` abre diretamente a câmara traseira em telemóveis.
 */
export function FotoInput({
  valor,
  onChange,
  label = "Fotografia",
  capturar = true,
  maxLado = 1024,
  qualidade = 0.7,
  className,
  compacto,
}: {
  valor: string | null;
  onChange: (foto: string | null) => void;
  label?: string;
  capturar?: boolean;
  maxLado?: number;
  qualidade?: number;
  className?: string;
  compacto?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [aProcessar, setAProcessar] = useState(false);

  async function escolher(f?: File) {
    if (!f) return;
    setAProcessar(true);
    try {
      onChange(await comprimirImagem(f, { maxLado, qualidade }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível preparar a fotografia.");
    } finally {
      setAProcessar(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={input}
        type="file"
        accept="image/*"
        {...(capturar ? { capture: "environment" as const } : {})}
        className="sr-only"
        aria-label={label}
        onChange={(e) => void escolher(e.target.files?.[0])}
      />
      {valor ? (
        <div className="relative overflow-hidden rounded-md border border-border bg-muted">
          <img
            src={valor}
            alt={label}
            className={cn("w-full object-cover", compacto ? "h-28" : "h-44")}
          />
          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-foreground/60 to-transparent p-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-8"
              onClick={() => input.current?.click()}
              disabled={aProcessar}
            >
              <Camera /> Repetir
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              className="h-8"
              onClick={() => onChange(null)}
              aria-label="Remover fotografia"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={aProcessar}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed border-input bg-muted/40 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            compacto ? "h-20" : "h-32 touch-target",
          )}
        >
          {aProcessar ? (
            <Loader2 className="size-5 animate-spin" />
          ) : capturar ? (
            <Camera className="size-5" />
          ) : (
            <ImagePlus className="size-5" />
          )}
          <span className="font-medium">
            {aProcessar ? "A preparar…" : capturar ? "Tirar fotografia" : "Escolher imagem"}
          </span>
          <span className="text-xs">{label}</span>
        </button>
      )}
    </div>
  );
}
