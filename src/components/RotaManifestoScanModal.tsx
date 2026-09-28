import { useState, useRef } from "react";
import { Camera, QrCode, Upload, FileText, CheckCircle2, Trash2, Plus, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/shared";
import { toast } from "sonner";
import { extrairDadosEtiqueta, processarLoteImagens, type DadosEtiquetaExtraidos } from "@/lib/ocr/parser";
import { LeitorCodigo } from "@/components/estafeta/LeitorCodigo";

export interface ItemParadaScan {
  id: string;
  codigo_barras?: string;
  cliente: string;
  morada: string;
  codigo_postal?: string;
  origem: "barcode" | "ocr" | "manual";
}

export function RotaManifestoScanModal({
  aberto,
  onAbertoChange,
  onConcluido,
}: {
  aberto: boolean;
  onAbertoChange: (v: boolean) => void;
  onConcluido: (itens: ItemParadaScan[]) => void;
}) {
  const [itens, setItens] = useState<ItemParadaScan[]>([]);
  const [leitorBarcodeAberto, setLeitorBarcodeAberto] = useState(false);
  const [aProcessarOCR, setAProcessarOCR] = useState(false);
  const [progressoTexto, setProgressoTexto] = useState("");
  const inputMultiFotosRef = useRef<HTMLInputElement>(null);

  function adicionarItem(novo: Omit<ItemParadaScan, "id">) {
    const item: ItemParadaScan = {
      ...novo,
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    };
    setItens((prev) => [item, ...prev]);
  }

  function removerItem(id: string) {
    setItens((prev) => prev.filter((it) => it.id !== id));
  }

  // Handler de Bip de Código de Barras
  function onBarcodeLido(codigo: string) {
    if (!codigo) return;
    const jaExiste = itens.some((it) => it.codigo_barras === codigo);
    if (jaExiste) {
      toast.warning(`Objeto ${codigo} já bipado nesta lista.`);
      return;
    }

    adicionarItem({
      codigo_barras: codigo,
      cliente: `Encomenda ${codigo}`,
      morada: "A preencher ou localização automática",
      origem: "barcode",
    });
    toast.success(`Código ${codigo} bipado!`);
  }

  // Handler de Upload em Lote de Fotos de Etiquetas
  async function onFotosEtiquetasSelecionadas(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setAProcessarOCR(true);
    try {
      const extraidos = await processarLoteImagens(Array.from(files), (atual, total, msg) => {
        setProgressoTexto(msg || `A analisar etiqueta ${atual} de ${total}...`);
      });

      let novos = 0;
      for (const dado of extraidos) {
        if (!dado.cliente && !dado.morada && !dado.codigo) continue;
        adicionarItem({
          codigo_barras: dado.codigo,
          cliente: dado.cliente || `Destinatário ${itens.length + novos + 1}`,
          morada: dado.morada || "Morada pendente",
          codigo_postal: dado.codigoPostal,
          origem: "ocr",
        });
        novos++;
      }

      toast.success(`${novos} paradas adicionadas via OCR com sucesso!`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao processar lote de imagens com OCR.");
    } finally {
      setAProcessarOCR(false);
      setProgressoTexto("");
      if (inputMultiFotosRef.current) inputMultiFotosRef.current.value = "";
    }
  }

  function confirmarEnvio() {
    if (itens.length === 0) {
      toast.error("Adicione ao menos uma parada via Scan ou OCR.");
      return;
    }
    onConcluido(itens);
    onAbertoChange(false);
    setItens([]);
  }

  return (
    <>
      <Modal
        aberto={aberto}
        onAbertoChange={onAbertoChange}
        titulo="Estúdio Scan & OCR de Rotas (Empresa)"
        descricao="Crie ou enriqueça a rota por bipagem contínua via câmara ou fotos das etiquetas de expedição."
        largura="lg"
        icone={
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/12 text-primary">
            <Sparkles className="size-5" />
          </span>
        }
        rodape={
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">
              {itens.length} parada{itens.length === 1 ? "" : "s"} preparadas
            </span>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onAbertoChange(false)}>
                Cancelar
              </Button>
              <Button onClick={confirmarEnvio} disabled={itens.length === 0}>
                Importar {itens.length} para a Rota
              </Button>
            </div>
          </div>
        }
      >
        <div className="space-y-4 py-2">
          {/* Ações de Bipagem e OCR em lote */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-20 flex flex-col gap-1.5 border-dashed border-2 hover:border-primary/50"
              onClick={() => setLeitorBarcodeAberto(true)}
            >
              <QrCode className="size-6 text-primary" />
              <span className="font-semibold text-xs">Bipar Código de Barras</span>
              <span className="text-[10px] text-muted-foreground">Câmara contínua</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={aProcessarOCR}
              className="h-20 flex flex-col gap-1.5 border-dashed border-2 hover:border-primary/50"
              onClick={() => inputMultiFotosRef.current?.click()}
            >
              {aProcessarOCR ? (
                <>
                  <Loader2 className="size-6 animate-spin text-primary" />
                  <span className="text-xs font-semibold">{progressoTexto || "Processando..."}</span>
                </>
              ) : (
                <>
                  <Camera className="size-6 text-primary" />
                  <span className="font-semibold text-xs">Foto OCR de Etiquetas</span>
                  <span className="text-[10px] text-muted-foreground">1 ou múltiplos ficheiros</span>
                </>
              )}
            </Button>

            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              ref={inputMultiFotosRef}
              onChange={onFotosEtiquetasSelecionadas}
            />
          </div>

          {/* Lista de itens prontos para entrar na rota */}
          <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
            <div className="bg-muted/40 px-3 py-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Paradas Bipadas / Lidas ({itens.length})</span>
              {itens.length > 0 && (
                <button
                  type="button"
                  onClick={() => setItens([])}
                  className="text-xs text-destructive hover:underline font-normal"
                >
                  Limpar tudo
                </button>
              )}
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-border">
              {itens.length === 0 ? (
                <p className="text-center py-8 text-xs text-muted-foreground">
                  Nenhuma etiqueta bipada ou processada ainda.
                </p>
              ) : (
                itens.map((it, idx) => (
                  <div key={it.id} className="p-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-[10px]">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold truncate text-foreground">{it.cliente}</p>
                        <p className="text-muted-foreground truncate">{it.morada}</p>
                        {it.codigo_barras && (
                          <span className="inline-block mt-0.5 font-mono text-[10px] text-primary/80 bg-primary/5 px-1 rounded">
                            {it.codigo_barras}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removerItem(it.id)}
                      className="size-7 p-0 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* Leitor de código contínuo */}
      <LeitorCodigo
        aberto={leitorBarcodeAberto}
        onAbertoChange={setLeitorBarcodeAberto}
        onLido={onBarcodeLido}
      />
    </>
  );
}
