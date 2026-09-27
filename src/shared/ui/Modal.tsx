import type { ReactNode } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

type Largura = "sm" | "md" | "lg" | "xl";
const larguras: Record<Largura, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
};

const largurasPainel: Record<Largura, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-xl",
  xl: "sm:max-w-3xl",
};

/**
 * Modal próprio da aplicação (nunca os diálogos nativos do sistema).
 * Conteúdo com scroll interno e rodapé fixo para ações.
 *
 * - `centro`: diálogo centrado — confirmações e avisos curtos.
 * - `painel`: criar, editar e ver detalhe. Painel lateral direito no computador
 *   (a lista continua à vista) e gaveta inferior no telemóvel.
 */
export function Modal({
  aberto,
  onAbertoChange,
  titulo,
  descricao,
  icone,
  largura = "md",
  variante = "centro",
  rodape,
  children,
  className,
}: {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  titulo: ReactNode;
  descricao?: ReactNode;
  icone?: ReactNode;
  largura?: Largura;
  variante?: "centro" | "painel";
  rodape?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const movel = useIsMobile();

  if (variante === "painel") {
    return (
      <Sheet open={aberto} onOpenChange={onAbertoChange}>
        <SheetContent
          side={movel ? "bottom" : "right"}
          className={cn(
            "flex flex-col gap-0 p-0",
            movel ? "max-h-[92dvh] rounded-t-xl" : cn("w-full", largurasPainel[largura]),
            className,
          )}
        >
          {movel ? (
            <span
              aria-hidden="true"
              className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border"
            />
          ) : null}
          <SheetHeader className="border-b border-border px-6 py-4 text-left">
            <div className="flex items-start gap-3 pr-6">
              {icone ? <span className="mt-0.5 shrink-0">{icone}</span> : null}
              <div className="min-w-0">
                <SheetTitle className="text-base leading-tight">{titulo}</SheetTitle>
                {descricao ? (
                  <SheetDescription className="mt-1">{descricao}</SheetDescription>
                ) : null}
              </div>
            </div>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
          {rodape ? (
            <div className="flex flex-col-reverse gap-2 border-t border-border bg-muted/30 px-6 py-3 pb-safe sm:flex-row sm:justify-end">
              {rodape}
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={aberto} onOpenChange={onAbertoChange}>
      <DialogContent
        className={cn(
          "flex max-h-[92dvh] flex-col gap-0 overflow-hidden p-0",
          larguras[largura],
          className,
        )}
      >
        <DialogHeader className="border-b border-border px-6 py-4 text-left">
          <div className="flex items-start gap-3 pr-6">
            {icone ? <span className="mt-0.5 shrink-0">{icone}</span> : null}
            <div className="min-w-0">
              <DialogTitle className="text-base leading-tight">{titulo}</DialogTitle>
              {descricao ? (
                <DialogDescription className="mt-1">{descricao}</DialogDescription>
              ) : null}
            </div>
          </div>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {rodape ? (
          <DialogFooter className="border-t border-border bg-muted/30 px-6 py-3 sm:justify-end">
            {rodape}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/** Confirmação própria (substitui window.confirm). */
export function ConfirmDialog({
  aberto,
  onAbertoChange,
  titulo,
  descricao,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  destrutivo,
  aProcessar,
  onConfirmar,
}: {
  aberto: boolean;
  onAbertoChange: (aberto: boolean) => void;
  titulo: ReactNode;
  descricao?: ReactNode;
  textoConfirmar?: string;
  textoCancelar?: string;
  destrutivo?: boolean;
  aProcessar?: boolean;
  onConfirmar: () => void | Promise<void>;
}) {
  return (
    <Modal
      aberto={aberto}
      onAbertoChange={onAbertoChange}
      titulo={titulo}
      descricao={descricao}
      largura="sm"
      icone={
        destrutivo ? (
          <span className="flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive">
            <AlertTriangle className="size-5" />
          </span>
        ) : undefined
      }
      rodape={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onAbertoChange(false)}
            disabled={aProcessar}
          >
            {textoCancelar}
          </Button>
          <Button
            type="button"
            variant={destrutivo ? "destructive" : "default"}
            disabled={aProcessar}
            onClick={() => void onConfirmar()}
          >
            {aProcessar ? <Loader2 className="animate-spin" /> : null}
            {textoConfirmar}
          </Button>
        </>
      }
    />
  );
}
