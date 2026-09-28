import type { Database } from "@/integrations/supabase/types";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { StatusBadge } from "@/shared";
import { SLA_PARADA_MIN, STOP_ESTADOS, dataCurta, euro, hora, minutosEntre } from "@/lib/domain";

type Parada = Database["public"]["Tables"]["stops"]["Row"];

function extrairFotos(p: Parada): string[] {
  const urls = new Set<string>();
  if (p.foto_url) urls.add(p.foto_url);
  if (Array.isArray(p.fotos)) {
    for (const f of p.fotos) {
      if (typeof f === "string") urls.add(f);
      else if (f && typeof f === "object" && !Array.isArray(f) && typeof f.url === "string") urls.add(f.url);
    }
  }
  return [...urls];
}

function extrairChecklist(p: Parada): [string, boolean][] {
  const c = p.checklist;
  if (!c || typeof c !== "object" || Array.isArray(c)) return [];
  return Object.entries(c).map(([k, v]) => [k, v === true]);
}

function Linha({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="text-muted-foreground">{rotulo}</span>
      <span className="text-right font-medium break-words min-w-0">{valor ?? "—"}</span>
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{titulo}</h3>
      <div className="divide-y divide-border">{children}</div>
    </section>
  );
}

export function ParadaDetalheSheet({
  parada,
  onFechar,
}: {
  parada: Parada | null;
  onFechar: () => void;
}) {
  const p = parada;
  const e = p ? STOP_ESTADOS[p.estado as keyof typeof STOP_ESTADOS] : undefined;
  const permanencia = p ? minutosEntre(p.iniciada_em, p.concluida_em) : null;
  const fotos = p ? extrairFotos(p) : [];
  const checklist = p ? extrairChecklist(p) : [];
  const dataHora = (v: string | null) => (v ? `${dataCurta(v)} ${hora(v)}` : "—");

  return (
    <Sheet open={p != null} onOpenChange={(o) => !o && onFechar()}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        {p ? (
          <div className="space-y-6">
            <SheetHeader>
              <div className="flex items-center gap-2">
                <SheetTitle>#{p.ordem} {p.cliente}</SheetTitle>
                <StatusBadge label={e?.label ?? p.estado} tone={e?.tone ?? "muted"} />
              </div>
              <SheetDescription>
                {p.morada}
                {p.codigo_postal ? ` · ${p.codigo_postal}` : ""}
              </SheetDescription>
            </SheetHeader>

            {p.motivo_insucesso ? (
              <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                Insucesso: {p.motivo_insucesso}
              </p>
            ) : null}

            <Secao titulo="Parada">
              <Linha rotulo="Tipo" valor={p.tipo === "recolha" ? "Recolha" : "Entrega"} />
              <Linha rotulo="Objetos" valor={p.objetos} />
              <Linha rotulo="Telefone" valor={p.telefone} />
              <Linha rotulo="Código de barras" valor={p.codigo_barras} />
              <Linha rotulo="Origem" valor={p.origem} />
              <Linha rotulo="Valor pago" valor={p.valor_pago != null ? euro(Number(p.valor_pago)) : null} />
              <Linha rotulo="Coordenadas" valor={p.lat != null && p.lng != null ? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` : null} />
            </Secao>

            <Secao titulo="Tempos">
              <Linha rotulo="Criada" valor={dataHora(p.created_at)} />
              <Linha rotulo="Iniciada" valor={dataHora(p.iniciada_em)} />
              <Linha rotulo="Concluída" valor={dataHora(p.concluida_em)} />
              <Linha
                rotulo="Permanência"
                valor={permanencia != null ? `${permanencia} min${permanencia > SLA_PARADA_MIN ? " (excedeu SLA)" : ""}` : null}
              />
              {p.transferida_em ? <Linha rotulo="Transferida em" valor={dataHora(p.transferida_em)} /> : null}
            </Secao>

            <Secao titulo="Prova de entrega">
              <Linha rotulo="Assinado por" valor={p.assinatura_nome} />
              <Linha rotulo="Registada em" valor={dataHora(p.prova_em)} />
              <Linha
                rotulo="Local da prova"
                valor={p.prova_lat != null && p.prova_lng != null ? `${p.prova_lat.toFixed(5)}, ${p.prova_lng.toFixed(5)}` : null}
              />
            </Secao>

            {checklist.length ? (
              <Secao titulo="Checklist">
                {checklist.map(([item, ok]) => (
                  <Linha key={item} rotulo={item} valor={ok ? "✓ Confirmado" : "✗ Pendente"} />
                ))}
              </Secao>
            ) : null}

            {fotos.length || p.assinatura_img ? (
              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fotos e assinatura</h3>
                <div className="grid grid-cols-2 gap-2">
                  {fotos.map((url) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      <img src={url} alt="Comprovativo" className="aspect-square w-full rounded border border-border object-cover" />
                    </a>
                  ))}
                  {p.assinatura_img ? (
                    <img src={p.assinatura_img} alt="Assinatura" className="col-span-2 h-32 w-full rounded border border-border bg-card object-contain" />
                  ) : null}
                </div>
              </section>
            ) : null}

            {p.notas ? (
              <Secao titulo="Notas">
                <p className="py-1.5 text-sm whitespace-pre-wrap">{p.notas}</p>
              </Secao>
            ) : null}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
