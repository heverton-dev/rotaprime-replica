import { forwardRef, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof Button>, "size" | "children"> & {
  /** Nome da ação — usado como aria-label e dica. */
  label: string;
  children: React.ReactNode;
  /** Ponto de notificação (transitions.dev notification badge). */
  notificacao?: boolean | number | undefined;
  /** Mostra dica ao passar o rato (por omissão sim). */
  dica?: boolean | undefined;
  tamanho?: "sm" | "md" | "lg" | undefined;
};

const tamanhos = { sm: "size-8", md: "size-10", lg: "size-12 touch-target" } as const;

/** Botão só com ícone, acessível e com dica; usado em cabeçalhos e barras de ação. */
export const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  {
    label,
    children,
    notificacao,
    dica = true,
    tamanho = "md",
    className,
    variant = "ghost",
    ...rest
  },
  ref,
) {
  const temNotificacao = typeof notificacao === "number" ? notificacao > 0 : Boolean(notificacao);
  const botao = (
    <Button
      ref={ref}
      type="button"
      size="icon"
      variant={variant}
      aria-label={label}
      className={cn("relative", tamanhos[tamanho], className)}
      {...rest}
    >
      {children}
      {notificacao !== undefined ? (
        <span className="t-badge" data-open={temNotificacao ? "true" : "false"} aria-hidden="true">
          <span className="t-badge-dot min-w-4 rounded-full bg-primary px-1 text-[10px] leading-4 font-bold text-primary-foreground ring-2 ring-background">
            {typeof notificacao === "number" && notificacao > 0
              ? notificacao > 99
                ? "99+"
                : notificacao
              : ""}
          </span>
        </span>
      ) : null}
    </Button>
  );
  if (!dica) return botao;
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>{botao}</TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});
