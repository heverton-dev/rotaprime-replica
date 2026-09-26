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
import { cn } from "@/lib/utils";

type Largura = "sm" | "md" | "lg" | "xl";
const larguras: Record<Largura, string> = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-4xl",
};

/**
 * Modal próprio da aplicação (nunca os diálogos nativos do sistema).
 * Conteúdo com scroll interno e rodapé fixo para ações.
 */
export function Modal({
  aberto,
  onAbertoChange,
  titulo,
  descricao,
  icone,
  largura = "md",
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
  rodape?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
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
              {descricao ? <DialogDescription className="mt-1">{descricao}</DialogDescription> : null}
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
          <Button type="button" variant="outline" onClick={() => onAbertoChange(false)} disabled={aProcessar}>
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
