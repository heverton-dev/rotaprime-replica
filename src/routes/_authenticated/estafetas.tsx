import { createFileRoute } from "@tanstack/react-router";
import { InlineEditField, StatusBadge } from "@/shared";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLE_LABELS, TIME_TIPOS, hora } from "@/lib/domain";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/estafetas")({
  head: () => ({
    meta: [
      { title: "Estafetas — Prime Router" },
      {
        name: "description",
        content: "Cadastro de estafetas, carta de condução, base operacional e níveis de acesso.",
      },
      { property: "og:title", content: "Estafetas — Prime Router" },
      {
        property: "og:description",
        content: "Cadastro de estafetas, carta de condução e níveis de acesso.",
      },
    ],
  }),
  component: Estafetas,
});

function Estafetas() {
  const qc = useQueryClient();
  const { isGod } = useAuth();

  const perfis = useQuery({
    queryKey: ["perfis-detalhe"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, nome, telefone, carta_conducao, base, ativo, avatar_url, pode_otimizar, pode_inserir_em_rota_iniciada, iban, periodicidade_pagamento, valor_entrega, valor_recolha",
        )
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const papeis = useQuery({
    queryKey: ["papeis"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("user_id, role");
      if (error) throw error;
      return data;
    },
  });

  const pontos = useQuery({
    queryKey: ["ponto-hoje"],
    queryFn: async () => {
      const inicio = new Date();
      inicio.setHours(0, 0, 0, 0);
      const { data, error } = await supabase
        .from("time_entries")
        .select("user_id, tipo, created_at")
        .gte("created_at", inicio.toISOString())
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });

  const guardar = useMutation({
    mutationFn: async (v: { id: string; campos: Record<string, unknown> }) => {
      const { error } = await supabase
        .from("profiles")
        .update(v.campos as never)
        .eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Cadastro atualizado.");
      void qc.invalidateQueries({ queryKey: ["perfis-detalhe"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminShell
      titulo="Estafetas"
      descricao="Cadastro, base operacional, níveis de acesso e ponto do dia."
      acoes={
        <Button variant="outline" size="sm" onClick={() => void perfis.refetch()}>
          <RefreshCw className="mr-1.5 size-4" /> Atualizar lista
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {(perfis.data ?? []).map((p) => {
          const roles = (papeis.data ?? []).filter((r) => r.user_id === p.id);
          const registos = (pontos.data ?? []).filter((t) => t.user_id === p.id);
          const ultimo = registos[registos.length - 1];
          return (
            <Card key={p.id}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="truncate text-base">{p.nome || "Sem nome"}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {roles.map((r) => ROLE_LABELS[r.role as keyof typeof ROLE_LABELS]).join(", ") ||
                      "Sem nível atribuído"}
                  </p>
                </div>
                <StatusBadge
                  label={p.ativo ? "Ativo" : "Inativo"}
                  tone={p.ativo ? "success" : "muted"}
                />
              </CardHeader>
              <CardContent className="space-y-3">
                <FotografiaPerfil
                  id={p.id}
                  nome={p.nome || "Estafeta"}
                  foto={p.avatar_url}
                  onGuardar={(foto) => guardar.mutate({ id: p.id, campos: { avatar_url: foto } })}
                />
                <InlineEditField
                  label="Telefone"
                  valor={p.telefone ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: p.id, campos: { telefone: v } })}
                />
                <InlineEditField
                  label="Carta de condução"
                  valor={p.carta_conducao ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: p.id, campos: { carta_conducao: v } })}
                />
                <InlineEditField
                  label="Base operacional"
                  valor={p.base ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: p.id, campos: { base: v } })}
                />
                <InlineEditField
                  label="IBAN"
                  valor={p.iban ?? ""}
                  onGuardar={(v) => guardar.mutate({ id: p.id, campos: { iban: v } })}
                />
                <InlineEditField
                  label="Periodicidade (Pagamento)"
                  valor={p.periodicidade_pagamento ?? ""}
                  onGuardar={(v) =>
                    guardar.mutate({ id: p.id, campos: { periodicidade_pagamento: v } })
                  }
                />
                <InlineEditField
                  label="Taxa Entrega (€)"
                  valor={p.valor_entrega?.toString() ?? ""}
                  onGuardar={(v) =>
                    guardar.mutate({
                      id: p.id,
                      campos: { valor_entrega: Number(v.replace(",", ".")) || null },
                    })
                  }
                />
                <InlineEditField
                  label="Taxa Recolha (€)"
                  valor={p.valor_recolha?.toString() ?? ""}
                  onGuardar={(v) =>
                    guardar.mutate({
                      id: p.id,
                      campos: { valor_recolha: Number(v.replace(",", ".")) || null },
                    })
                  }
                />
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`pode-otim-${p.id}`}>Pode otimizar rota na app</Label>
                  <Switch
                    id={`pode-otim-${p.id}`}
                    checked={p.pode_otimizar ?? false}
                    onCheckedChange={(v) =>
                      guardar.mutate({ id: p.id, campos: { pode_otimizar: v } })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`pode-inserir-${p.id}`}>Aceita coletas em rota iniciada</Label>
                  <Switch
                    id={`pode-inserir-${p.id}`}
                    checked={p.pode_inserir_em_rota_iniciada ?? false}
                    onCheckedChange={(v) =>
                      guardar.mutate({ id: p.id, campos: { pode_inserir_em_rota_iniciada: v } })
                    }
                  />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={`ativo-${p.id}`}>Cadastro ativo</Label>
                  <Switch
                    id={`ativo-${p.id}`}
                    checked={p.ativo}
                    onCheckedChange={(v) => guardar.mutate({ id: p.id, campos: { ativo: v } })}
                  />
                </div>
                <div className="border-t border-border pt-3 text-xs text-muted-foreground">
                  Ponto de hoje:{" "}
                  {ultimo
                    ? `${TIME_TIPOS[ultimo.tipo as keyof typeof TIME_TIPOS] ?? ultimo.tipo} às ${hora(ultimo.created_at)}`
                    : "sem registos"}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {isGod ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Sessão com nível GOD: restrições de geofencing e rastreamento podem ser inativadas no
          ambiente do estafeta para testes e auditorias técnicas.
        </p>
      ) : null}
    </AdminShell>
  );
}

function FotografiaPerfil({
  id,
  nome,
  foto,
  onGuardar,
}: {
  id: string;
  nome: string;
  foto: string | null;
  onGuardar: (foto: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [aProcessar, setAProcessar] = useState(false);
  const iniciais = nome
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

  const escolher = async (ficheiro?: File) => {
    if (!ficheiro) return;
    setAProcessar(true);
    try {
      const fotoOtimizada = await otimizarFotografia(ficheiro);
      onGuardar(fotoOtimizada);
    } catch {
      toast.error("Não foi possível preparar a fotografia.");
    } finally {
      setAProcessar(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-3 border-b border-border pb-3">
      <Avatar className="h-14 w-14 border border-border">
        <AvatarImage src={foto ?? undefined} alt={`Fotografia de ${nome}`} />
        <AvatarFallback>{iniciais}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Fotografia de perfil</p>
        <p className="text-xs text-muted-foreground">Usada na identificação do mapa ao vivo.</p>
      </div>
      <input
        ref={input}
        id={`foto-${id}`}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => void escolher(e.target.files?.[0])}
      />
      <Button
        type="button"
        size="icon"
        variant="outline"
        disabled={aProcessar}
        onClick={() => input.current?.click()}
        title="Alterar fotografia"
        aria-label={`Alterar fotografia de ${nome}`}
      >
        {aProcessar ? <Loader2 className="animate-spin" /> : <Camera />}
      </Button>
    </div>
  );
}

function otimizarFotografia(ficheiro: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Leitura inválida"));
    leitor.onload = () => {
      const imagem = new Image();
      imagem.onerror = () => reject(new Error("Imagem inválida"));
      imagem.onload = () => {
        const tamanho = 256;
        const canvas = document.createElement("canvas");
        canvas.width = tamanho;
        canvas.height = tamanho;
        const contexto = canvas.getContext("2d");
        if (!contexto) return reject(new Error("Imagem inválida"));
        const lado = Math.min(imagem.width, imagem.height);
        const origemX = (imagem.width - lado) / 2;
        const origemY = (imagem.height - lado) / 2;
        contexto.drawImage(imagem, origemX, origemY, lado, lado, 0, 0, tamanho, tamanho);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      imagem.src = String(leitor.result);
    };
    leitor.readAsDataURL(ficheiro);
  });
}
