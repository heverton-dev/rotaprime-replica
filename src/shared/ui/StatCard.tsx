import type { ComponentType } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Tone } from "../tones";

const iconTone: Partial<Record<Tone, string>> = {
  success: "bg-success/12 text-success",
  destructive: "bg-destructive/12 text-destructive",
  warning: "bg-warning/18 text-warning-foreground dark:text-warning",
  info: "bg-info/12 text-info",
  primary: "bg-primary/12 text-primary",
};

/** Cartão de indicador (KPI) padrão da aplicação. */
export function StatCard({
  label,
  valor,
  icon: Icon,
  tone,
  className,
}: {
  label: string;
  valor: string;
  icon?: ComponentType<{ className?: string }>;
  tone?: Tone;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardContent className={cn("py-5", Icon && "flex items-center gap-3")}>
        {Icon ? (
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-md",
              (tone && iconTone[tone]) ?? "bg-accent text-accent-foreground",
            )}
          >
            <Icon className="size-5" />
          </span>
        ) : null}
        <span className="flex min-w-0 flex-col-reverse">
          <span className="block text-2xl numeric-data">{valor}</span>
          <span className="block text-xs text-muted-foreground">{label}</span>
        </span>
      </CardContent>
    </Card>
  );
}
