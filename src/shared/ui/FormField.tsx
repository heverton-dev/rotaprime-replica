import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Campo de formulário com etiqueta, ajuda e erro. */
export function FormField({
  id,
  label,
  ajuda,
  erro,
  children,
}: {
  id?: string;
  label: string;
  ajuda?: string;
  erro?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {erro ? (
        <p className="text-xs text-destructive">{erro}</p>
      ) : ajuda ? (
        <p className="text-xs text-muted-foreground">{ajuda}</p>
      ) : null}
    </div>
  );
}

/** Campo que guarda ao sair (edição em linha). */
export function InlineEditField({
  label,
  valor,
  onGuardar,
}: {
  label: string;
  valor: string;
  onGuardar: (v: string) => void;
}) {
  return (
    <FormField label={label}>
      <Input
        defaultValue={valor}
        onBlur={(e) => {
          if (e.target.value !== valor) onGuardar(e.target.value);
        }}
      />
    </FormField>
  );
}
