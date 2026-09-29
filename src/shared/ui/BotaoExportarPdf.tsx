import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { toast } from "sonner";

export function BotaoExportarPdf({
  onExportar,
  disabled,
  rotulo = "Exportar PDF",
  label,
  className,
  iconOnly = false,
  carregando,
}: {
  onExportar: () => void | Promise<void>;
  disabled?: boolean;
  rotulo?: string;
  label?: string;
  className?: string;
  iconOnly?: boolean;
  carregando?: boolean;
}) {
  const [aCarregar, setACarregar] = useState(false);
  const texto = label || rotulo;
  const emProgresso = carregando || aCarregar;

  const handleClick = async () => {
    try {
      setACarregar(true);
      await onExportar();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(`Falha ao exportar PDF: ${msg}`);
      console.error("[BotaoExportarPdf] Erro na exportação:", err);
    } finally {
      setACarregar(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size={iconOnly ? "icon" : "sm"}
      disabled={disabled || emProgresso}
      onClick={() => void handleClick()}
      title={texto}
      aria-label={texto}
      className={cn(
        iconOnly && "size-9 sm:size-10 touch-target shrink-0",
        className,
      )}
    >
      {emProgresso ? (
        <Loader2 className={cn("size-4 animate-spin", !iconOnly && "mr-1.5")} />
      ) : (
        <FileDown className={cn("size-4 text-primary", !iconOnly && "mr-1.5")} />
      )}
      {!iconOnly ? texto : null}
    </Button>
  );
}
