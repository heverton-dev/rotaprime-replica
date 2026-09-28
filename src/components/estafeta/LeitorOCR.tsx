import { useState, useRef } from "react";
import { Camera, Image as ImageIcon, Loader2, CheckCircle2, Files } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/shared";
import { toast } from "sonner";
import { processarLoteImagens, type DadosEtiquetaExtraidos } from "@/lib/ocr/parser";

export function LeitorOCR({
  aberto,
  onAbertoChange,
  onExtraido,
  onLoteExtraido,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  onExtraido?: (dados: { cliente?: string; morada?: string; codigo?: string }) => void;
  onLoteExtraido?: (itens: DadosEtiquetaExtraidos[]) => void;
}) {
  const [aProcessar, setAProcessar] = useState(false);
  const [progressoTexto, setProgressoTexto] = useState("");
  const inputCameraRef = useRef<HTMLInputElement>(null);
  const inputGaleriaRef = useRef<HTMLInputElement>(null);

  async function onFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setAProcessar(true);

    try {
      const extraidos = await processarLoteImagens(files, (atual, total, texto) => {
        setProgressoTexto(texto || `A analisar etiqueta ${atual} de ${total}...`);
      });

      if (extraidos.length === 0) {
        toast.error("Nenhuma etiqueta reconhecida.");
        return;
      }

      if (onLoteExtraido) {
        onLoteExtraido(extraidos);
      }

      // Se passou o callback legado de 1 parada e há pelo menos 1 resultado
      if (onExtraido && extraidos.length > 0) {
        onExtraido({
          cliente: extraidos[0].cliente,
          morada: extraidos[0].morada,
          codigo: extraidos[0].codigo,
        });
      }

      toast.success(
        extraidos.length > 1
          ? `${extraidos.length} etiquetas processadas com sucesso!`
          : "Etiqueta lida com sucesso!",
      );
      onAbertoChange(false);
    } catch (err) {
      console.error("[LeitorOCR] Erro:", err);
      toast.error("Erro ao processar as etiquetas com OCR.");
    } finally {
      setAProcessar(false);
      setProgressoTexto("");
      if (inputCameraRef.current) inputCameraRef.current.value = "";
      if (inputGaleriaRef.current) inputGaleriaRef.current.value = "";
    }
  }

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo="Reconhecimento de Etiquetas (OCR Inteligente)"
      descricao="Fotografe ou anexe uma ou mais etiquetas de uma vez. A IA extrairá destinatários, códigos e moradas automaticamente."
      largura="sm"
      icone={
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/12 text-primary">
          <Camera className="size-5" />
        </span>
      }
      rodape={
        <Button variant="outline" onClick={() => onAbertoChange(false)} disabled={aProcessar}>
          Cancelar
        </Button>
      }
    >
      <div className="space-y-4 py-4 text-center">
        {aProcessar ? (
          <div className="flex flex-col items-center justify-center p-8 space-y-4">
            <Loader2 className="size-10 animate-spin text-primary" />
            <p className="text-sm font-medium animate-pulse">{progressoTexto || "A processar..."}</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              Pode tirar uma foto ou selecionar múltiplos ficheiros de fotos de etiquetas:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={() => inputCameraRef.current?.click()}
                className="h-24 flex flex-col gap-2"
                variant="outline"
              >
                <Camera className="size-7 text-primary" />
                <span className="font-semibold text-xs">Tirar Foto</span>
              </Button>
              <Button
                onClick={() => inputGaleriaRef.current?.click()}
                className="h-24 flex flex-col gap-2"
                variant="outline"
              >
                <Files className="size-7 text-primary" />
                <span className="font-semibold text-xs">Múltiplas Fotos</span>
              </Button>

              {/* Câmara direta */}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                ref={inputCameraRef}
                onChange={onFilesSelected}
              />
              {/* Seleção em lote de ficheiros com multiple */}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                ref={inputGaleriaRef}
                onChange={onFilesSelected}
              />
            </div>
            <p className="text-xs text-muted-foreground pt-2">
              Suporta etiquetas de CTT Expresso, DPD, Paack e transportadoras com código postal.
            </p>
          </>
        )}
      </div>
    </Modal>
  );
}
