import { useState, useRef } from "react";
import { Camera, Image as ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/shared";
import { toast } from "sonner";

export function LeitorOCR({
  aberto,
  onAbertoChange,
  onExtraido,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  onExtraido: (dados: { cliente?: string; morada?: string; codigo?: string }) => void;
}) {
  const [aProcessar, setAProcessar] = useState(false);
  const inputCameraRef = useRef<HTMLInputElement>(null);
  const inputGaleriaRef = useRef<HTMLInputElement>(null);

  async function onFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setAProcessar(true);
    try {
      const imgUrl = URL.createObjectURL(file);
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(imgUrl, "por", {
        logger: (m) => console.log(m),
      });
      
      URL.revokeObjectURL(imgUrl);
      
      const texto = result.data.text;
      
      // Lógica heurística simples para OCR de etiquetas CTT/Transportadoras:
      const linhas = texto.split('\n').map(l => l.trim()).filter(l => l.length > 2);
      
      let codigo = "";
      let cliente = "";
      let morada = "";
      
      // Procura possíveis códigos de rastreio (padrão 2 letras, 9 números, 2 letras p. ex. RR123456789PT)
      const matchCodigo = texto.match(/[A-Z]{2}\d{9}[A-Z]{2}/i);
      if (matchCodigo) {
        codigo = matchCodigo[0].toUpperCase();
      }

      // Procura padrões de código postal de Portugal (4 dígitos - 3 dígitos)
      const matchCP = texto.match(/\d{4}-\d{3}/);
      let linhaCPIndex = -1;
      
      if (matchCP) {
         linhaCPIndex = linhas.findIndex(l => l.includes(matchCP[0]));
      }

      // Se acharmos o código postal, normalmente a linha anterior ou 2 linhas antes é a Rua, e antes o Cliente
      if (linhaCPIndex > 0) {
         if (linhaCPIndex >= 2) {
            cliente = linhas[linhaCPIndex - 2];
            morada = linhas[linhaCPIndex - 1] + " " + linhas[linhaCPIndex];
         } else {
            morada = linhas[linhaCPIndex - 1] + " " + linhas[linhaCPIndex];
         }
      } else {
         // Fallback se não achar código postal, tenta pegar as primeiras linhas como cliente e morada
         if (linhas.length > 0) cliente = linhas[0];
         if (linhas.length > 1) morada = linhas[1];
      }

      // Limpeza básica
      cliente = cliente.replace(/Remetente|Destinatario|Destinatário/gi, '').trim();

      onExtraido({ cliente, morada, codigo });
      onAbertoChange(false);
      toast.success("Dados extraídos com sucesso!");

    } catch (err) {
      console.error(err);
      toast.error("Erro ao ler imagem da etiqueta.");
    } finally {
      setAProcessar(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo="Reconhecimento Inteligente (OCR)"
      descricao="Fotografe a etiqueta ou anexe uma imagem. A IA lerá o nome e morada para auto-preenchimento."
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
             <p className="text-sm font-medium animate-pulse">A analisar etiqueta (OCR)...</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">Escolha a origem da imagem da etiqueta de transporte:</p>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={() => inputCameraRef.current?.click()} className="h-24 flex flex-col gap-2" variant="outline">
                 <Camera className="size-8" />
                 <span>Tirar Foto</span>
              </Button>
              <Button onClick={() => inputGaleriaRef.current?.click()} className="h-24 flex flex-col gap-2" variant="outline">
                 <ImageIcon className="size-8" />
                 <span>Anexar Imagem</span>
              </Button>
              {/* Câmara direta — capture força abertura da câmara no mobile */}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                ref={inputCameraRef}
                onChange={onFileSelected}
              />
              {/* Galeria/ficheiro — sem capture para abrir o seletor de ficheiros */}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={inputGaleriaRef}
                onChange={onFileSelected}
              />
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
