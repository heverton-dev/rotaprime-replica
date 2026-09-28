import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BotaoExportarPdf({
  onExportar,
  disabled,
  rotulo = "Exportar PDF",
  className,
}: {
  onExportar: () => void | Promise<void>;
  disabled?: boolean;
  rotulo?: string;
  className?: string;
}) {
  const [aCarregar, setACarregar] = useState(false);

  const handleClick = async () => {
    try {
      setACarregar(true);
      await onExportar();
    } finally {
      setACarregar(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled || aCarregar}
      onClick={() => void handleClick()}
      title="Pré-visualizar, imprimir ou guardar relatório em PDF"
      className={className}
    >
      {aCarregar ? (
        <Loader2 className="mr-1.5 size-4 animate-spin" />
      ) : (
        <FileDown className="mr-1.5 size-4 text-primary" />
      )}
      {rotulo}
    </Button>
  );
}
