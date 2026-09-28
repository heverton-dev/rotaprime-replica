import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type ItemAcaoCabecalho = {
  label: string;
  icone?: ReactNode;
  onClick?: () => void | Promise<void>;
  href?: string;
  disabled?: boolean;
  variante?: "default" | "destructive";
};

export function AcoesCabecalho({
  principal,
  secundarias = [],
  voltar,
  className,
}: {
  principal?: ItemAcaoCabecalho;
  secundarias?: ItemAcaoCabecalho[];
  voltar?: { href: string; label?: string };
  className?: string;
}) {
  const todasAcoes = [
    ...(principal ? [principal] : []),
    ...secundarias,
  ];

  // Se não houver ações secundárias e apenas a principal
  if (secundarias.length === 0 && principal) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {voltar && (
          <Button variant="outline" size="sm" asChild>
            <Link to={voltar.href}>
              <ArrowLeft className="mr-1.5 size-4" />
              <span>{voltar.label ?? "Voltar"}</span>
            </Link>
          </Button>
        )}
        {principal.href ? (
          <Button size="sm" asChild disabled={principal.disabled}>
            <Link to={principal.href}>
              {principal.icone && <span className="mr-1.5 shrink-0">{principal.icone}</span>}
              {principal.label}
            </Link>
          </Button>
        ) : (
          <Button size="sm" onClick={principal.onClick} disabled={principal.disabled}>
            {principal.icone && <span className="mr-1.5 shrink-0">{principal.icone}</span>}
            {principal.label}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {voltar && (
        <Button variant="outline" size="sm" asChild>
          <Link to={voltar.href}>
            <ArrowLeft className="mr-1.5 size-4" />
            <span className="hidden xs:inline">{voltar.label ?? "Voltar"}</span>
          </Link>
        </Button>
      )}

      {/* Botão de destaque em ecrãs médios e maiores */}
      {principal && (
        principal.href ? (
          <Button size="sm" asChild disabled={principal.disabled} className="hidden sm:inline-flex">
            <Link to={principal.href}>
              {principal.icone && <span className="mr-1.5 shrink-0">{principal.icone}</span>}
              {principal.label}
            </Link>
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={principal.onClick}
            disabled={principal.disabled}
            className="hidden sm:inline-flex"
          >
            {principal.icone && <span className="mr-1.5 shrink-0">{principal.icone}</span>}
            {principal.label}
          </Button>
        )
      )}

      {/* Menu flutuante de ações */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className="gap-1.5 font-medium">
            <span className="sm:hidden flex items-center">
              {principal?.icone ? (
                <span className="mr-1 shrink-0">{principal.icone}</span>
              ) : null}
              Ações
            </span>
            <span className="hidden sm:inline">Mais ações</span>
            <ChevronDown className="size-3.5 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 bg-card border-border shadow-elev-2">
          {/* Em mobile, exibe a ação principal no topo */}
          {principal && (
            <DropdownMenuItem
              className={cn(
                "sm:hidden cursor-pointer font-medium text-primary focus:text-primary",
                principal.disabled && "pointer-events-none opacity-50",
              )}
              onClick={principal.onClick}
              asChild={!!principal.href}
            >
              {principal.href ? (
                <Link to={principal.href} className="flex items-center w-full">
                  {principal.icone && <span className="mr-2 shrink-0">{principal.icone}</span>}
                  {principal.label}
                </Link>
              ) : (
                <div className="flex items-center w-full">
                  {principal.icone && <span className="mr-2 shrink-0">{principal.icone}</span>}
                  {principal.label}
                </div>
              )}
            </DropdownMenuItem>
          )}

          {secundarias.map((item, idx) => (
            <DropdownMenuItem
              key={idx}
              className={cn(
                "cursor-pointer",
                item.variante === "destructive" && "text-destructive focus:text-destructive",
                item.disabled && "pointer-events-none opacity-50",
              )}
              onClick={item.onClick}
              asChild={!!item.href}
            >
              {item.href ? (
                <Link to={item.href} className="flex items-center w-full">
                  {item.icone && <span className="mr-2 shrink-0">{item.icone}</span>}
                  {item.label}
                </Link>
              ) : (
                <div className="flex items-center w-full">
                  {item.icone && <span className="mr-2 shrink-0">{item.icone}</span>}
                  {item.label}
                </div>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
