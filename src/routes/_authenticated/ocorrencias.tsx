import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { StatusBadge } from "@/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { registarOcorrencia } from "@/lib/ocorrencias.functions";

export const Route = createFileRoute("/_authenticated/ocorrencias")({
  head: () => ({
    meta: [
      { title: "Ocorrências — Prime Router" },
      {
        name: "description",
        content: "Registo de ocorrências de entrega com classificação e próximos passos por IA.",
      },
      { property: "og:title", content: "Ocorrências — Prime Router" },
      {
        property: "og:description",
        content: "Descreva a ocorrência e receba classificação e próximos passos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Ocorrencias,
});

const CATEGORIAS: Record<string, string> = {
  destinatario_ausente: "Destinatário ausente",
  morada_incorreta: "Morada incorreta",
  encomenda_danificada: "Encomenda danificada",
  recusa: "Recusa",
  atraso: "Atraso",
  acidente_veiculo: "Acidente / veículo",
  seguranca: "Segurança",
  outro: "Outro",
};
const GRAVIDADE: Record<
  string,
  { label: string; tone: "muted" | "info" | "warning" | "destructive" }
> = {
  baixa: { label: "Baixa", tone: "muted" },
  media: { label: "Média", tone: "info" },
  alta: { label: "Alta", tone: "warning" },
  critica: { label: "Crítica", tone: "destructive" },
};

function Ocorrencias() {
  const qc = useQueryClient();
  const registar = useServerFn(registarOcorrencia);
  const [texto, setTexto] = useState("");
  const [aEnviar, setAEnviar] = useState(false);

  const lista = useQuery({
    queryKey: ["ocorrencias"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incidents")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  async function enviar() {
    if (texto.trim().length < 10) {
      toast.error("Descreva a ocorrência com pelo menos 10 caracteres.");
      return;
    }
    setAEnviar(true);
    try {
      await registar({ data: { descricao: texto.trim(), stop_id: null } });
      setTexto("");
      toast.success("Ocorrência classificada.");
      void qc.invalidateQueries({ queryKey: ["ocorrencias"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao registar.");
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <AdminShell
      titulo="Ocorrências"
      descricao="Descreva o que aconteceu. A IA classifica e sugere os próximos passos."
      acoes={
        <Button
          size="sm"
          disabled={aEnviar || texto.trim().length < 10}
          onClick={() => void enviar()}
        >
          <Sparkles className="mr-1.5 size-4" /> Classificar ocorrência
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nova ocorrência</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            rows={5}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: O estafeta da rota Lisboa Centro chegou à Rua Augusta 120 e a caixa estava amolgada; o cliente recusou receber."
          />
          <Button onClick={() => void enviar()} disabled={aEnviar}>
            <Sparkles className="size-4" />
            {aEnviar ? "A classificar…" : "Classificar ocorrência"}
          </Button>
        </CardContent>
      </Card>

      <div className="mt-6 space-y-3">
        {lista.data?.length === 0 ? (
          <p className="text-sm text-muted-foreground">Ainda não há ocorrências registadas.</p>
        ) : null}
        {lista.data?.map((o) => {
          const g = GRAVIDADE[o.gravidade ?? ""];
          const passos = Array.isArray(o.proximos_passos) ? (o.proximos_passos as string[]) : [];
          return (
            <Card key={o.id}>
              <CardContent className="space-y-2 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    {CATEGORIAS[o.categoria ?? ""] ?? "Sem categoria"}
                  </span>
                  {g ? (
                    <StatusBadge label={`Gravidade ${g.label.toLowerCase()}`} tone={g.tone} />
                  ) : null}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {new Date(o.created_at).toLocaleString("pt-PT")}
                  </span>
                </div>
                {o.resumo ? <p className="text-sm">{o.resumo}</p> : null}
                <p className="text-xs text-muted-foreground">{o.descricao}</p>
                {passos.length ? (
                  <ol className="list-decimal space-y-1 pl-5 text-sm">
                    {passos.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ol>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AdminShell>
  );
}
